package com.leadsfinder.search;

/**
 * Business types we can search for. Each one maps to FIXED search terms per provider:
 * an OpenStreetMap tag filter and a Google Places text query.
 * Because these texts come from this enum and never from user input,
 * nobody can inject anything into a provider query.
 */
public enum Niche {
    CLINIC("Clinics & doctors", "[\"amenity\"~\"^(clinic|doctors)$\"]", "medical clinic"),
    DENTIST("Dentists", "[\"amenity\"=\"dentist\"]", "dentist"),
    PHYSIOTHERAPY("Physiotherapy", "[\"healthcare\"=\"physiotherapist\"]", "physiotherapist"),
    PSYCHOLOGY("Psychology & therapy", "[\"healthcare\"~\"^(psychotherapist|psychologist)$\"]", "psychologist"),
    VETERINARY("Veterinary", "[\"amenity\"=\"veterinary\"]", "veterinarian"),
    OPTICIAN("Opticians", "[\"shop\"=\"optician\"]", "optician");

    private final String label;
    private final String osmFilter;
    private final String googleQuery;

    Niche(String label, String osmFilter, String googleQuery) {
        this.label = label;
        this.osmFilter = osmFilter;
        this.googleQuery = googleQuery;
    }

    public String label() { return label; }
    public String osmFilter() { return osmFilter; }
    public String googleQuery() { return googleQuery; }
}
