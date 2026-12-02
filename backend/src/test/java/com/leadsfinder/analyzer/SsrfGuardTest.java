package com.leadsfinder.analyzer;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.net.URI;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.Test;

class SsrfGuardTest {

    private final SsrfGuard guard = new SsrfGuard();

    // Every one of these must be refused. Literal IPs are used so the test needs no DNS.
    @ParameterizedTest
    @ValueSource(strings = {
            "http://127.0.0.1/",            // loopback
            "http://localhost/",            // loopback by name
            "http://[::1]/",                // IPv6 loopback
            "http://10.0.0.5/",             // private network
            "http://172.16.0.1/",
            "http://192.168.1.1/",
            "http://169.254.169.254/latest/meta-data/", // cloud metadata
            "http://0.0.0.0/",
            "http://100.64.0.1/",           // carrier-grade NAT
            "http://[fd00::1]/",            // IPv6 unique-local
            "http://[::ffff:127.0.0.1]/",   // IPv4-mapped loopback
            "http://2130706433/",           // 127.0.0.1 written as one number
            "http://127.1/",                // short form of 127.0.0.1
            "http://[64:ff9b::7f00:1]/",    // NAT64 embedding 127.0.0.1
            "http://[2002:7f00:1::]/",      // 6to4 embedding 127.0.0.1
            "http://[::7f00:1]/",           // deprecated IPv4-compatible form
            "http://203.0.113.5/",          // documentation range
            "http://user:pw@example.com/",  // credentials in URL
            "http://example.com:22/",       // not a web port
            "ftp://example.com/",           // wrong scheme
            "file:///etc/passwd",
            "javascript:alert(1)",
    })
    void blocksDangerousUrls(String url) {
        assertThrows(UnsafeUrlException.class, () -> guard.check(URI.create(url)));
    }

    @Test
    void allowsPublicAddresses() {
        assertDoesNotThrow(() -> guard.check(URI.create("https://93.184.216.34/"))); // public IP literal
        assertDoesNotThrow(() -> guard.check(URI.create("http://8.8.8.8:8080/")));
    }
}
