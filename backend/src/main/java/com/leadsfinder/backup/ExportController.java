package com.leadsfinder.backup;

import com.leadsfinder.crm.Category;
import com.leadsfinder.crm.CategoryRepository;
import com.leadsfinder.crm.Company;
import com.leadsfinder.crm.CompanyRepository;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Downloads all companies as a CSV file (opens in Excel / Google Sheets). */
@RestController
public class ExportController {

    private static final List<String> HEADER = Arrays.asList(
            "Category", "Company", "Contact", "Phone", "Email", "Website", "Location", "Potential", "Sale value", "Notes", "Lead date",
            "Status", "Next action", "Next follow-up", "Created");

    private final CompanyRepository companies;
    private final CategoryRepository categories;

    public ExportController(CompanyRepository companies, CategoryRepository categories) {
        this.companies = companies;
        this.categories = categories;
    }

    @GetMapping("/api/export/companies.csv")
    public ResponseEntity<byte[]> export() {
        Map<Long, String> names = categories.findAll().stream().collect(Collectors.toMap(Category::getId, Category::getName));
        StringBuilder csv = new StringBuilder("﻿"); // BOM so Excel reads UTF-8 accents correctly
        csv.append(CsvWriter.row(HEADER));
        for (Company c : companies.findAll(Sort.by("categoryId", "name"))) {
            csv.append(CsvWriter.row(Arrays.asList(
                    names.get(c.getCategoryId()), c.getName(), c.getContactName(), c.getPhone(), c.getEmail(),
                    c.getWebsite(), c.getLocation(), c.getPotential(), Company.euros(c.getSaleCents()), c.getNotes(), c.getLeadDate(), c.getStatus(), c.getNextAction(), c.getNextFollowUp(), c.getCreatedAt())));
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename("companies.csv").build().toString())
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv.toString().getBytes(StandardCharsets.UTF_8));
    }
}
