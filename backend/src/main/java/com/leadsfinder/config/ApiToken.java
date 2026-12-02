package com.leadsfinder.config;

/** The secret token protecting the API, available to other beans (e.g. to build the browser URL). */
public record ApiToken(String value) {
}
