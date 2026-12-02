package com.leadsfinder.analyzer;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * Downloads a web page from an UNTRUSTED url, safely:
 * every address (also after each redirect) goes through the UrlGuard, redirects are limited,
 * there are timeouts, and the body is capped. Only HTML-like content is read.
 */
@Component
public class SafeFetcher {

    /** What we learned from the download. body is null when the content was not HTML. */
    public record Result(URI finalUri, int status, String body, long millis) {
    }

    /** Thrown when the site cannot be reached at all. */
    public static class FetchFailedException extends RuntimeException {
        public FetchFailedException(String message, Throwable cause) {
            super(message, cause);
        }
    }

    private static final int MAX_REDIRECTS = 3;
    private static final int MAX_BYTES = 1_500_000; // 1.5 MB of HTML is already huge

    // Shared daemon timer used as a watchdog that cuts off downloads that take too long.
    private static final ScheduledExecutorService WATCHDOG = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "fetch-watchdog");
        t.setDaemon(true);
        return t;
    });

    private final UrlGuard guard;
    private final Duration totalTimeout; // limit for the WHOLE fetch: all redirects + reading the body
    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(8))
            .followRedirects(HttpClient.Redirect.NEVER) // we follow redirects ourselves so each hop is checked
            .build();

    @Autowired
    public SafeFetcher(UrlGuard guard) {
        this(guard, Duration.ofSeconds(20));
    }

    SafeFetcher(UrlGuard guard, Duration totalTimeout) { // package-private: tests use a short timeout
        this.guard = guard;
        this.totalTimeout = totalTimeout;
    }

    private static void closeQuietly(InputStream in) {
        try {
            in.close();
        } catch (IOException ignored) {
            // nothing useful to do
        }
    }

    public Result fetch(URI start) {
        long startedAt = System.nanoTime();
        long deadline = startedAt + totalTimeout.toNanos();
        URI current = start;
        try {
            for (int hop = 0; hop <= MAX_REDIRECTS; hop++) {
                if (System.nanoTime() > deadline) throw new FetchFailedException("Timed out", null);
                guard.check(current); // throws UnsafeUrlException for anything non-public
                HttpRequest request = HttpRequest.newBuilder(current)
                        .timeout(Duration.ofSeconds(10))
                        .header("User-Agent", "Mozilla/5.0 (compatible; LeadsFinderBot/0.1)")
                        .header("Accept", "text/html")
                        .GET().build();
                HttpResponse<InputStream> response = client.send(request, HttpResponse.BodyHandlers.ofInputStream());

                int status = response.statusCode();
                if (status >= 300 && status < 400) {
                    String location = response.headers().firstValue("Location").orElse(null);
                    response.body().close();
                    if (location == null) break;
                    current = current.resolve(location); // may be relative
                    continue;
                }
                String type = response.headers().firstValue("Content-Type").orElse("").toLowerCase();
                String body = null;
                InputStream in = response.body();
                // Watchdog: if the server trickles data too slowly, closing the stream aborts the blocked read.
                var cutoff = WATCHDOG.schedule(() -> closeQuietly(in),
                        Math.max(1, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);
                try (in) {
                    if (type.contains("html")) {
                        body = new String(in.readNBytes(MAX_BYTES), StandardCharsets.UTF_8); // cap size
                    }
                } finally {
                    cutoff.cancel(false);
                }
                return new Result(current, status, body, (System.nanoTime() - startedAt) / 1_000_000);
            }
            throw new FetchFailedException("Too many redirects", null);
        } catch (IOException e) {
            throw new FetchFailedException("Could not connect", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new FetchFailedException("Interrupted", e);
        } catch (IllegalArgumentException e) {
            throw new UnsafeUrlException("Invalid URL"); // bad Location header, etc.
        }
    }
}
