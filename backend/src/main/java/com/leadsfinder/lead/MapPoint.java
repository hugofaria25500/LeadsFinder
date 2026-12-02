package com.leadsfinder.lead;

/** Minimal lead data for drawing a pin on the map (keeps the response small even with many leads). */
public record MapPoint(Long id, String name, double latitude, double longitude,
                       int opportunityScore, LeadStatus status, SiteQuality siteQuality) {

    public static MapPoint from(Lead l) {
        return new MapPoint(l.getId(), l.getName(), l.getLatitude(), l.getLongitude(),
                l.getOpportunityScore(), l.getStatus(), l.getSiteQuality());
    }
}
