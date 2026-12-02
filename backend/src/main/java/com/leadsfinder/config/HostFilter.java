package com.leadsfinder.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Set;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * SECURITY: only answers requests addressed to localhost / 127.0.0.1.
 * Defends against "DNS rebinding", where a malicious web page makes the browser believe that
 * evil.example resolves to our local server. Such requests carry a foreign Host header and are refused.
 * Also adds basic hardening headers to every response (including the served UI files).
 */
public class HostFilter extends OncePerRequestFilter {

    private static final Set<String> ALLOWED_HOSTS = Set.of("localhost", "127.0.0.1", "[::1]", "::1");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (!ALLOWED_HOSTS.contains(request.getServerName().toLowerCase())) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            return;
        }
        response.setHeader("X-Content-Type-Options", "nosniff");   // browsers must trust the declared file types
        response.setHeader("X-Frame-Options", "DENY");              // the UI can never be embedded in another page
        chain.doFilter(request, response);
    }
}
