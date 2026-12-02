package com.leadsfinder.lead;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/** What the UI receives. A separate type keeps database internals out of the API. */
public record LeadResponse(
        Long id, String name, String category, String address, String city, String phone, String email,
        String website, WebsiteStatus websiteStatus, Double latitude, Double longitude,
        LeadSource source, LeadStatus status, LocalDate nextFollowUp,
        Integer siteScore, SiteQuality siteQuality, List<String> siteReasons, Instant siteCheckedAt,
        int opportunityScore,
        Instant createdAt, Instant updatedAt) {

    public static LeadResponse from(Lead l) {
        // Reasons are stored one per line; the API exposes them as a list.
        List<String> reasons = l.getSiteReasons() == null ? List.of() : List.of(l.getSiteReasons().split("\n"));
        return new LeadResponse(l.getId(), l.getName(), l.getCategory(), l.getAddress(), l.getCity(),
                l.getPhone(), l.getEmail(), l.getWebsite(), l.getWebsiteStatus(), l.getLatitude(),
                l.getLongitude(), l.getSource(), l.getStatus(), l.getNextFollowUp(),
                l.getSiteScore(), l.getSiteQuality(), reasons, l.getSiteCheckedAt(), l.getOpportunityScore(),
                l.getCreatedAt(), l.getUpdatedAt());
    }
}
