package com.leadsfinder.analyzer;

import com.leadsfinder.lead.SiteQuality;
import java.net.URI;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.springframework.stereotype.Component;

/**
 * Scores a website from 0 (terrible) to 100 (modern) using simple, explainable checks.
 * Every point lost adds a plain-English reason, so the user can see WHY a site was judged outdated.
 */
@Component
public class WebsiteAnalyzer {

    // "(c) 2014", "Copyright 2010 - 2016", "&copy; 2019"... captures the years that follow.
    private static final Pattern COPYRIGHT = Pattern.compile(
            "(?:©|copyright|&copy;)[^0-9]{0,40}((?:19|20)\\d{2})(?:\\s*[-–]\\s*((?:19|20)\\d{2}))?", Pattern.CASE_INSENSITIVE);
    private static final Pattern OLD_JQUERY = Pattern.compile("jquery[-.]?(?:1|2)\\.\\d", Pattern.CASE_INSENSITIVE);

    private final SafeFetcher fetcher;

    public WebsiteAnalyzer(SafeFetcher fetcher) {
        this.fetcher = fetcher;
    }

    /** Downloads the site and analyzes it. Network problems become an UNREACHABLE report. */
    public SiteReport analyze(URI url) {
        SafeFetcher.Result page;
        try {
            page = fetcher.fetch(url);
        } catch (SafeFetcher.FetchFailedException e) {
            return new SiteReport(0, SiteQuality.UNREACHABLE,
                    List.of("The site could not be reached (offline, timeout or invalid certificate)"));
        }
        if (page.status() >= 400) {
            return new SiteReport(0, SiteQuality.UNREACHABLE, List.of("The site answered with error " + page.status()));
        }
        if (page.body() == null) {
            return new SiteReport(20, SiteQuality.POOR, List.of("The address did not return a normal web page"));
        }
        return analyzeHtml(page.body(), page.finalUri(), page.millis(), Year.now().getValue());
    }

    /** Pure scoring logic (no network), easy to unit-test. */
    static SiteReport analyzeHtml(String html, URI finalUri, long millis, int currentYear) {
        Document doc = Jsoup.parse(html);
        int score = 100;
        List<String> reasons = new ArrayList<>();

        // --- security / basics ---
        if (!"https".equalsIgnoreCase(finalUri.getScheme())) {
            score -= 20;
            reasons.add("Not served over HTTPS (browsers show a \"not secure\" warning)");
        }
        if (millis > 3000) {
            score -= 10;
            reasons.add("Slow to respond (" + millis + " ms)");
        }

        // --- mobile friendliness ---
        if (doc.select("meta[name=viewport]").isEmpty()) {
            score -= 25;
            reasons.add("No mobile viewport: probably not mobile-friendly");
        }

        // --- age signals ---
        int year = latestCopyrightYear(doc.text());
        if (year > 0) {
            int age = currentYear - year;
            if (age >= 4) {
                score -= 20;
                reasons.add("Footer copyright says " + year + " (not updated for " + age + " years)");
            } else if (age >= 2) {
                score -= 10;
                reasons.add("Footer copyright says " + year);
            }
        }
        if (!doc.select("font, center, marquee, blink, frameset, frame").isEmpty()) {
            score -= 15;
            reasons.add("Uses obsolete HTML tags (font/center/marquee/frames)");
        }
        if (!doc.select("embed[src$=.swf], object[data$=.swf], object[type*=flash]").isEmpty()) {
            score -= 10;
            reasons.add("Uses Flash content (no longer works in browsers)");
        }
        if (doc.select("script[src]").stream().anyMatch(s -> OLD_JQUERY.matcher(s.attr("src")).find())) {
            score -= 10;
            reasons.add("Uses a very old jQuery version");
        }
        if (doc.select("table").size() >= 8) {
            score -= 10;
            reasons.add("Page layout is built with tables (old technique)");
        }

        // --- content / SEO basics ---
        if (doc.title().isBlank()) {
            score -= 5;
            reasons.add("Missing page title");
        }
        if (doc.select("meta[name=description]").isEmpty()) {
            score -= 5;
            reasons.add("Missing meta description (weak for Google)");
        }
        if (doc.text().length() < 300) {
            score -= 10;
            reasons.add("Almost no text on the home page");
        }

        // --- information only (no penalty) ---
        String generator = doc.select("meta[name=generator]").attr("content");
        if (!generator.isBlank()) {
            reasons.add("Built with: " + generator.substring(0, Math.min(generator.length(), 60)));
        }

        score = Math.max(0, score);
        SiteQuality quality = score >= 75 ? SiteQuality.GOOD : score >= 50 ? SiteQuality.FAIR : SiteQuality.POOR;
        if (reasons.isEmpty()) reasons.add("No problems detected");
        return new SiteReport(score, quality, reasons);
    }

    /** Highest year found next to a copyright sign, or 0 if none. */
    private static int latestCopyrightYear(String text) {
        int latest = 0;
        Matcher m = COPYRIGHT.matcher(text);
        while (m.find()) {
            latest = Math.max(latest, Integer.parseInt(m.group(1)));
            if (m.group(2) != null) latest = Math.max(latest, Integer.parseInt(m.group(2)));
        }
        return latest;
    }
}
