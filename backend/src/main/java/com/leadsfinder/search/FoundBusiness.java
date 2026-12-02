package com.leadsfinder.search;

import com.leadsfinder.lead.LeadSource;
import java.net.URI;

/**
 * A business returned by any provider, before it becomes a Lead.
 * SECURITY: third-party data is untrusted, so the compact constructor cleans every text field
 * (length limits, only http(s) websites, plausible email) no matter which provider made it.
 */
public record FoundBusiness(
        LeadSource source, String externalId, String name, String category, String address, String city,
        String phone, String email, String website, Double latitude, Double longitude) {

    public FoundBusiness {
        name = clip(name, 200);
        category = clip(category, 100);
        address = clip(address, 300);
        city = clip(city, 100);
        phone = clip(phone, 40);
        email = cleanEmail(email);
        website = cleanWebsite(website);
    }

    static String clip(String value, int max) {
        if (value == null) return null;
        String v = value.trim();
        if (v.isEmpty()) return null;
        return v.length() > max ? v.substring(0, max) : v;
    }

    private static String cleanEmail(String value) {
        String v = clip(value, 200);
        // Cheap plausibility check; the lead form validates properly when the user edits it.
        return v != null && v.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") ? v : null;
    }

    /** Keeps only http(s) URLs. Adds "https://" when the data has a bare domain like "clinica.pt". */
    static String cleanWebsite(String value) {
        String v = clip(value, 500);
        if (v == null) return null;
        if (!v.matches("(?i)^https?://.*")) {
            if (v.contains("://") || v.contains(" ")) return null; // other schemes (ftp:, javascript:) are dropped
            v = "https://" + v;
        }
        try {
            URI uri = URI.create(v);
            return uri.getHost() == null ? null : v;
        } catch (IllegalArgumentException e) {
            return null; // not a valid URL
        }
    }
}
