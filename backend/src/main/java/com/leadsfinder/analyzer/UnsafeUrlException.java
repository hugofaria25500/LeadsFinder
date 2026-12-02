package com.leadsfinder.analyzer;

/** Thrown when a URL must not be fetched (private address, bad scheme, ...). Becomes HTTP 400. */
public class UnsafeUrlException extends RuntimeException {
    public UnsafeUrlException(String message) {
        super(message);
    }
}
