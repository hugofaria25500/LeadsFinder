package com.leadsfinder.lead;

/**
 * Whether the business has a website.
 * NOT_FOUND means "we looked and found none", UNKNOWN means "not checked yet":
 * map data is incomplete, so these two must not be mixed up.
 */
public enum WebsiteStatus {
    UNKNOWN, NOT_FOUND, HAS_SITE
}
