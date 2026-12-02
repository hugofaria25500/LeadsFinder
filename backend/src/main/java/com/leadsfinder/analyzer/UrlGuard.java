package com.leadsfinder.analyzer;

import java.net.URI;

/** Decides whether a URL may be fetched. A tiny interface so tests can plug in a permissive version. */
@FunctionalInterface
public interface UrlGuard {

    /** @throws UnsafeUrlException if the URL must not be fetched */
    void check(URI uri);
}
