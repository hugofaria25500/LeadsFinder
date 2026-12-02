package com.leadsfinder.lead;

/**
 * Rates how good a sales opportunity a lead is (0-100) for someone selling websites/apps.
 * Idea: a business WITHOUT a website or with a bad one needs us most, and one we can actually
 * contact (phone, email) is easier to sell to. Finished deals (won/lost) are not opportunities.
 *
 * Breakdown: website situation up to 70 points + contactability up to 30 points.
 * Keeping it a small pure function makes the rules easy to read, test and tune.
 */
public final class OpportunityScorer {

    private OpportunityScorer() { }

    public static int score(Lead lead) {
        if (lead.getStatus() == LeadStatus.WON || lead.getStatus() == LeadStatus.LOST) {
            return 0;
        }
        return websitePoints(lead) + contactPoints(lead);
    }

    /** The worse the website situation, the more points. */
    private static int websitePoints(Lead lead) {
        if (lead.getWebsiteStatus() == WebsiteStatus.NOT_FOUND) return 70; // confirmed: no website at all
        if (lead.getWebsite() == null) return 45;                           // no address known, not verified
        if (lead.getSiteQuality() == null) return 20;                       // has a site, not analyzed yet
        if (lead.getSiteQuality() == SiteQuality.UNREACHABLE) return 65;    // listed site does not work
        // Analyzed: invert the site score (site 0/100 -> 60 points, site 100/100 -> 0 points).
        return (int) Math.round((100 - lead.getSiteScore()) * 0.6);
    }

    /** Easier to reach = easier to sell to. */
    private static int contactPoints(Lead lead) {
        int points = 0;
        if (lead.getPhone() != null) points += 10;
        if (lead.getEmail() != null) points += 15; // email is the best channel for a first pitch
        if (lead.getAddress() != null) points += 5;
        return points;
    }
}
