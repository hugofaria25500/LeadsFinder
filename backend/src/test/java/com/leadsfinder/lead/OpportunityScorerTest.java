package com.leadsfinder.lead;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class OpportunityScorerTest {

    private Lead lead(WebsiteStatus ws, String website, SiteQuality q, Integer siteScore) {
        Lead l = new Lead();
        l.setName("X");
        l.setWebsiteStatus(ws);
        l.setWebsite(website);
        l.setSiteQuality(q);
        l.setSiteScore(siteScore);
        return l;
    }

    @Test
    void noWebsiteBeatsOutdatedBeatsGoodSite() {
        int none = OpportunityScorer.score(lead(WebsiteStatus.NOT_FOUND, null, null, null));
        int poor = OpportunityScorer.score(lead(WebsiteStatus.HAS_SITE, "https://a.pt", SiteQuality.POOR, 30));
        int good = OpportunityScorer.score(lead(WebsiteStatus.HAS_SITE, "https://a.pt", SiteQuality.GOOD, 95));
        assertTrue(none > poor && poor > good, none + " > " + poor + " > " + good);
    }

    @Test
    void contactDetailsAddPoints() {
        Lead l = lead(WebsiteStatus.NOT_FOUND, null, null, null);
        int without = OpportunityScorer.score(l);
        l.setPhone("123");
        l.setEmail("a@b.pt");
        l.setAddress("Rua A");
        assertEquals(without + 30, OpportunityScorer.score(l));
        assertEquals(100, OpportunityScorer.score(l)); // best possible lead
    }

    @Test
    void finishedDealsAreNotOpportunities() {
        Lead l = lead(WebsiteStatus.NOT_FOUND, null, null, null);
        l.setStatus(LeadStatus.WON);
        assertEquals(0, OpportunityScorer.score(l));
        l.setStatus(LeadStatus.LOST);
        assertEquals(0, OpportunityScorer.score(l));
    }

    @Test
    void unreachableSiteIsAStrongOpportunity() {
        assertEquals(65, OpportunityScorer.score(lead(WebsiteStatus.HAS_SITE, "https://dead.pt", SiteQuality.UNREACHABLE, 0)));
    }
}
