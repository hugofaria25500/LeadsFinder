package com.leadsfinder.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Typed view of the "leads.*" properties in application.yml.
 * A record keeps it immutable and needs no boilerplate.
 */
@ConfigurationProperties(prefix = "leads")
public record AppProperties(String apiToken, List<String> allowedOrigins, String staticDir, boolean openBrowser) {
}
