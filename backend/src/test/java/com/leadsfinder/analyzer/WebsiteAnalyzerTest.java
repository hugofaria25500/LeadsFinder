package com.leadsfinder.analyzer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.leadsfinder.lead.SiteQuality;
import java.net.URI;
import org.junit.jupiter.api.Test;

class WebsiteAnalyzerTest {

    private static final int NOW = 2026;

    // A realistic old-school site: no viewport, <font>/<center>, copyright 2012, plain http.
    private static final String OLD_SITE = """
            <html><head><title>Clinica Sol</title></head><body>
            <center><font size="3">Bem vindo</font></center>
            <p>%s</p>
            <div>Copyright 2012 Clinica Sol</div>
            </body></html>""".formatted("texto ".repeat(80));

    // A modern site: https, viewport, description, recent copyright.
    private static final String MODERN_SITE = """
            <html><head><title>Clinica Lua</title>
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <meta name="description" content="Clinica dentaria no Porto">
            <meta name="generator" content="WordPress 6.5">
            </head><body><p>%s</p><footer>&copy; 2026 Clinica Lua</footer></body></html>""".formatted("texto ".repeat(80));

    @Test
    void oldSiteScoresPoorWithClearReasons() {
        SiteReport r = WebsiteAnalyzer.analyzeHtml(OLD_SITE, URI.create("http://sol.pt"), 500, NOW);

        assertEquals(SiteQuality.POOR, r.quality());
        assertTrue(r.score() < 50);
        String all = String.join("|", r.reasons());
        assertTrue(all.contains("HTTPS"));
        assertTrue(all.contains("mobile"));
        assertTrue(all.contains("2012"));
        assertTrue(all.contains("obsolete"));
    }

    @Test
    void modernSiteScoresGood() {
        SiteReport r = WebsiteAnalyzer.analyzeHtml(MODERN_SITE, URI.create("https://lua.pt"), 400, NOW);

        assertEquals(SiteQuality.GOOD, r.quality());
        assertEquals(100, r.score());
        assertTrue(String.join("|", r.reasons()).contains("WordPress")); // informational only
    }

    @Test
    void slowResponseIsPenalised() {
        SiteReport fast = WebsiteAnalyzer.analyzeHtml(MODERN_SITE, URI.create("https://lua.pt"), 400, NOW);
        SiteReport slow = WebsiteAnalyzer.analyzeHtml(MODERN_SITE, URI.create("https://lua.pt"), 5000, NOW);
        assertEquals(fast.score() - 10, slow.score());
    }
}
