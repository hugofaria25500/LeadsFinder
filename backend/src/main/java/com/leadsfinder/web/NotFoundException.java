package com.leadsfinder.web;

/** Thrown by services when something does not exist; becomes HTTP 404. */
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) {
        super(message);
    }
}
