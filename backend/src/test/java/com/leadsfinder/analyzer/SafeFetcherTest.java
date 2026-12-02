package com.leadsfinder.analyzer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** Tests the fetcher against a tiny local web server (the real guard would block localhost). */
class SafeFetcherTest {

    private HttpServer server;
    private String base;

    @BeforeEach
    void startServer() throws Exception {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        base = "http://localhost:" + server.getAddress().getPort();
        server.createContext("/ok", ex -> reply(ex, 200, "text/html", "<html>hello</html>"));
        server.createContext("/json", ex -> reply(ex, 200, "application/json", "{}"));
        server.createContext("/redirect", ex -> {
            ex.getResponseHeaders().add("Location", "/ok");
            ex.sendResponseHeaders(302, -1);
            ex.close();
        });
        server.createContext("/evil", ex -> { // redirects to a host the test guard refuses
            ex.getResponseHeaders().add("Location", "http://127.0.0.1:" + server.getAddress().getPort() + "/ok");
            ex.sendResponseHeaders(302, -1);
            ex.close();
        });
        server.createContext("/loop", ex -> {
            ex.getResponseHeaders().add("Location", "/loop");
            ex.sendResponseHeaders(302, -1);
            ex.close();
        });
        server.start();
    }

    @AfterEach
    void stopServer() {
        server.stop(0);
    }

    private static void reply(com.sun.net.httpserver.HttpExchange ex, int status, String type, String body) throws java.io.IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", type);
        ex.sendResponseHeaders(status, bytes.length);
        ex.getResponseBody().write(bytes);
        ex.close();
    }

    /** Test guard: only the host name "localhost" is acceptable (127.0.0.1 is "private"). */
    private final UrlGuard onlyLocalhostName = uri -> {
        if (!"localhost".equals(uri.getHost())) throw new UnsafeUrlException("blocked");
    };

    @Test
    void fetchesHtmlAndFollowsSafeRedirects() {
        var result = new SafeFetcher(onlyLocalhostName).fetch(URI.create(base + "/redirect"));
        assertEquals(200, result.status());
        assertTrue(result.body().contains("hello"));
        assertTrue(result.finalUri().getPath().endsWith("/ok"));
    }

    @Test
    void doesNotReadNonHtmlBodies() {
        assertNull(new SafeFetcher(onlyLocalhostName).fetch(URI.create(base + "/json")).body());
    }

    @Test
    void refusesRedirectsToBlockedHosts() {
        // /evil redirects to 127.0.0.1, which the guard rejects on the second hop
        assertThrows(UnsafeUrlException.class, () -> new SafeFetcher(onlyLocalhostName).fetch(URI.create(base + "/evil")));
    }

    @Test
    void cutsOffServersThatSendTheBodyTooSlowly() throws Exception {
        server.createContext("/slow", ex -> {
            ex.getResponseHeaders().add("Content-Type", "text/html");
            ex.sendResponseHeaders(200, 0); // chunked: headers now, body never finishes
            ex.getResponseBody().write('<');
            ex.getResponseBody().flush();
            try { Thread.sleep(5000); } catch (InterruptedException ignored) { }
            ex.close();
        });
        long start = System.currentTimeMillis();
        // 1-second total limit: the read must be aborted long before the server's 5 seconds
        try {
            new SafeFetcher(onlyLocalhostName, java.time.Duration.ofSeconds(1)).fetch(URI.create(base + "/slow"));
        } catch (RuntimeException expectedOrPartial) {
            // aborted read: either way we must not wait for the whole 5 s
        }
        assertTrue(System.currentTimeMillis() - start < 3500);
    }

    @Test
    void givesUpOnRedirectLoops() {
        assertThrows(SafeFetcher.FetchFailedException.class, () -> new SafeFetcher(onlyLocalhostName).fetch(URI.create(base + "/loop")));
    }
}
