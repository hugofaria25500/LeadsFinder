package com.leadsfinder.backup;

import com.leadsfinder.lead.Lead;
import com.leadsfinder.lead.LeadRepository;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Downloads all leads as a CSV file. */
@RestController
public class ExportController {

    private static final List<String> HEADER = Arrays.asList(
            "Name", "Category", "Address", "City", "Phone", "Email", "Website", "Website status", "Site quality",
            "Site score", "Opportunity score", "Status", "Next follow-up", "Source", "Created");

    private final LeadRepository repository;

    public ExportController(LeadRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/api/export/leads.csv")
    public ResponseEntity<byte[]> exportLeads() {
        StringBuilder csv = new StringBuilder("﻿"); // BOM so Excel reads UTF-8 accents correctly
        csv.append(CsvWriter.row(HEADER));
        for (Lead l : repository.findAll(Sort.by(Sort.Direction.DESC, "opportunityScore"))) {
            csv.append(CsvWriter.row(Arrays.asList(
                    l.getName(), l.getCategory(), l.getAddress(), l.getCity(), l.getPhone(), l.getEmail(),
                    l.getWebsite(), l.getWebsiteStatus(), l.getSiteQuality(), l.getSiteScore(),
                    l.getOpportunityScore(), l.getStatus(), l.getNextFollowUp(), l.getSource(), l.getCreatedAt())));
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename("leads.csv").build().toString())
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv.toString().getBytes(StandardCharsets.UTF_8));
    }
}
