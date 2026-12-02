package com.leadsfinder.web;

/** Thrown when the client asked for something invalid that bean validation cannot catch; becomes HTTP 400. */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }
}
