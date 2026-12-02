package com.leadsfinder.search;

/**
 * Business types we can search for. Each one maps to a FIXED OpenStreetMap tag filter.
 * Because the filter text comes from this enum and never from user input,
 * nobody can inject anything into the Overpass query.
 */
public enum Niche {
    CLINIC("Clinics & doctors", "[\"amenity\"~\"^(clinic|doctors)$\"]"),
    DENTIST("Dentists", "[\"amenity\"=\"dentist\"]"),
    PHYSIOTHERAPY("Physiotherapy", "[\"healthcare\"=\"physiotherapist\"]"),
    PSYCHOLOGY("Psychology & therapy", "[\"healthcare\"~\"^(psychotherapist|psychologist)$\"]"),
    VETERINARY("Veterinary", "[\"amenity\"=\"veterinary\"]"),
    OPTICIAN("Opticians", "[\"shop\"=\"optician\"]");

    private final String label;
    private final String osmFilter;

    Niche(String label, String osmFilter) {
        this.label = label;
        this.osmFilter = osmFilter;
    }

    public String label() { return label; }
    public String osmFilter() { return osmFilter; }
}
