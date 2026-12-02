package com.leadsfinder.http;

/** An outside service (OpenStreetMap, ...) failed or answered badly; becomes HTTP 502. */
public class ExternalServiceException extends RuntimeException {
    public ExternalServiceException(String message) {
        super(message);
    }

    public ExternalServiceException(String message, Throwable cause) {
        super(message, cause);
    }
}
