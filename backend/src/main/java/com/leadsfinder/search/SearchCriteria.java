package com.leadsfinder.search;

/** What to look for and where. Radius is in meters. */
public record SearchCriteria(Niche niche, double latitude, double longitude, int radiusMeters) {
}
