package com.leadsfinder.http;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * Minimal HTTP client for FIXED, trusted API URLs (Overpass, Nominatim, Google Places).
 * It adds timeouts, refuses redirects and caps the response size.
 * NOT for user-supplied URLs: those need the SSRF guard (see SafeFetcher).
 */
@Component
public class HttpFetcher {

    private static final int MAX_BYTES = 5 * 1024 * 1024; // 5 MB is plenty for these APIs
    private static final String USER_AGENT = "LeadsFinder/0.1 (local desktop app)";

    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();

    public String get(URI uri) {
        return send(HttpRequest.newBuilder(uri).GET());
    }

    /** POSTs a form body (application/x-www-form-urlencoded). */
    public String postForm(URI uri, String body) {
        return send(HttpRequest.newBuilder(uri)
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(body)));
    }

    /** POSTs JSON with extra headers (e.g. an API key header, which keeps secrets out of the URL). */
    public String postJson(URI uri, Map<String, String> headers, String json) {
        HttpRequest.Builder builder = HttpRequest.newBuilder(uri)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json));
        headers.forEach(builder::header);
        return send(builder);
    }

    private String send(HttpRequest.Builder builder) {
        HttpRequest request = builder.header("User-Agent", USER_AGENT).timeout(Duration.ofSeconds(40)).build();
        try {
            HttpResponse<InputStream> response = client.send(request, HttpResponse.BodyHandlers.ofInputStream());
            try (InputStream in = response.body()) {
                if (response.statusCode() != 200) {
                    // Only the status code is reported: response bodies could echo request details.
                    throw new ExternalServiceException("External service answered " + response.statusCode());
                }
                // Read at most MAX_BYTES + 1: if we get that extra byte the response is too big.
                byte[] data = in.readNBytes(MAX_BYTES + 1);
                if (data.length > MAX_BYTES) {
                    throw new ExternalServiceException("External response too large");
                }
                return new String(data, StandardCharsets.UTF_8);
            }
        } catch (IOException e) {
            throw new ExternalServiceException("Could not reach the external service", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ExternalServiceException("Request interrupted", e);
        }
    }
}
