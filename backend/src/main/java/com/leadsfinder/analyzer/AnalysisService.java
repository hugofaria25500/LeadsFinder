package com.leadsfinder.analyzer;

import com.leadsfinder.lead.Lead;
import com.leadsfinder.lead.LeadRepository;
import com.leadsfinder.lead.LeadService;
import com.leadsfinder.lead.SiteQuality;
import com.leadsfinder.web.BadRequestException;
import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.Semaphore;
import java.util.concurrent.atomic.AtomicBoolean;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

/**
 * Runs website analyses and stores the results.
 * The slow network part runs OUTSIDE any database transaction, then the result is saved quickly.
 */
@Service
public class AnalysisService {

    private static final int MAX_BATCH = 30;
    private static final int PARALLEL_DOWNLOADS = 5;

    private final AtomicBoolean batchRunning = new AtomicBoolean(false);
    private final WebsiteAnalyzer analyzer;
    private final LeadService leads;
    private final LeadRepository repository;

    public AnalysisService(WebsiteAnalyzer analyzer, LeadService leads, LeadRepository repository) {
        this.analyzer = analyzer;
        this.leads = leads;
        this.repository = repository;
    }

    /** Analyzes one lead's website and saves the result. */
    public Lead analyze(Long leadId) {
        Lead lead = leads.get(leadId);
        if (lead.getWebsite() == null) {
            throw new BadRequestException("This lead has no website to analyze");
        }
        return leads.saveAnalysis(leadId, analyzeSafely(lead.getWebsite()));
    }

    /** Analyzes up to `limit` leads that have a website but were never checked. Returns how many were done. */
    public int analyzePending(int limit) {
        // Only one batch at a time, so repeated clicks cannot multiply the parallel downloads.
        if (!batchRunning.compareAndSet(false, true)) {
            throw new BadRequestException("An analysis batch is already running");
        }
        try {
            return runBatch(limit);
        } finally {
            batchRunning.set(false);
        }
    }

    private int runBatch(int limit) {
        List<Lead> pending = repository.findByWebsiteIsNotNullAndSiteCheckedAtIsNull(
                PageRequest.of(0, Math.min(Math.max(limit, 1), MAX_BATCH)));

        // Download several sites at once (virtual threads are cheap), but never more than 5 together.
        Semaphore slots = new Semaphore(PARALLEL_DOWNLOADS);
        List<Future<SiteReport>> futures = new ArrayList<>();
        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (Lead lead : pending) {
                futures.add(pool.submit(() -> {
                    slots.acquire();
                    try {
                        return analyzeSafely(lead.getWebsite());
                    } finally {
                        slots.release();
                    }
                }));
            }
        } // closing the pool waits for all tasks

        int done = 0;
        for (int i = 0; i < pending.size(); i++) {
            try {
                leads.saveAnalysis(pending.get(i).getId(), futures.get(i).get());
                done++;
            } catch (Exception e) {
                // one failing site must not stop the others
            }
        }
        return done;
    }

    /** Never throws for bad URLs: those become an UNREACHABLE report instead. */
    private SiteReport analyzeSafely(String website) {
        try {
            return analyzer.analyze(URI.create(website));
        } catch (UnsafeUrlException | IllegalArgumentException e) {
            return new SiteReport(0, SiteQuality.UNREACHABLE, List.of("The website address is not allowed or invalid"));
        }
    }
}
