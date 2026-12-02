package com.leadsfinder.lead;

import java.time.Instant;
import java.time.LocalDate;

/** What the UI receives. A separate type keeps database internals out of the API. */
public record LeadResponse(
        Long id, String name, String category, String address, String city, String phone, String email,
        String website, WebsiteStatus websiteStatus, Double latitude, Double longitude,
        LeadSource source, LeadStatus status, LocalDate nextFollowUp, Instant createdAt, Instant updatedAt) {

    public static LeadResponse from(Lead l) {
        return new LeadResponse(l.getId(), l.getName(), l.getCategory(), l.getAddress(), l.getCity(),
                l.getPhone(), l.getEmail(), l.getWebsite(), l.getWebsiteStatus(), l.getLatitude(),
                l.getLongitude(), l.getSource(), l.getStatus(), l.getNextFollowUp(), l.getCreatedAt(),
                l.getUpdatedAt());
    }
}
