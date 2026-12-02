package com.leadsfinder.search;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Body of POST /api/search. */
public record SearchRequest(
        @NotNull Niche niche,
        @NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,
        @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude,
        @Min(1) @Max(50) int radiusKm,   // capped so one search cannot ask Overpass for a whole country
        String provider) {               // optional, defaults to "osm"
}
