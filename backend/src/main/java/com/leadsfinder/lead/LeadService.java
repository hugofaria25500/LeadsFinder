package com.leadsfinder.lead;

import com.leadsfinder.web.NotFoundException;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business logic for leads. Controllers call this; this calls the repository. */
@Service
@Transactional
public class LeadService {

    // Only these columns may be used for sorting, so clients cannot sort by arbitrary fields.
    private static final Set<String> SORTABLE = Set.of("name", "city", "status", "createdAt", "updatedAt");
    private static final int MAX_PAGE_SIZE = 100;

    private final LeadRepository repository;

    public LeadService(LeadRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public Page<Lead> search(String text, LeadStatus status, int page, int size, String sortBy, boolean desc) {
        // Clamp the inputs so a client cannot ask for a huge page or a negative one.
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        String sortField = SORTABLE.contains(sortBy) ? sortBy : "createdAt";
        Sort sort = Sort.by(desc ? Sort.Direction.DESC : Sort.Direction.ASC, sortField);
        return repository.findAll(filter(text, status), PageRequest.of(Math.max(page, 0), safeSize, sort));
    }

    @Transactional(readOnly = true)
    public Lead get(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Lead " + id + " not found"));
    }

    public Lead create(LeadRequest request) {
        Lead lead = new Lead();
        apply(lead, request);
        return repository.save(lead);
    }

    public Lead update(Long id, LeadRequest request) {
        Lead lead = get(id);
        apply(lead, request);
        return lead; // changes are saved automatically at the end of the transaction
    }

    public void delete(Long id) {
        repository.delete(get(id)); // get() gives a 404 if it does not exist
    }

    /** Builds the optional filters: free text over name/city/category, and exact status. */
    private Specification<Lead> filter(String text, LeadStatus status) {
        return (root, query, cb) -> {
            List<jakarta.persistence.criteria.Predicate> parts = new ArrayList<>();
            if (text != null && !text.isBlank()) {
                // Escape LIKE wildcards typed by the user so "%" is searched literally.
                String escaped = text.trim().toLowerCase().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
                String pattern = "%" + escaped + "%";
                parts.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern, '\\'),
                        cb.like(cb.lower(root.get("city")), pattern, '\\'),
                        cb.like(cb.lower(root.get("category")), pattern, '\\')));
            }
            if (status != null) {
                parts.add(cb.equal(root.get("status"), status));
            }
            return cb.and(parts.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };
    }

    /** Copies the request onto the entity. Blank text becomes null; unset enums keep defaults. */
    private void apply(Lead lead, LeadRequest r) {
        lead.setName(r.name().trim());
        lead.setCategory(blankToNull(r.category()));
        lead.setAddress(blankToNull(r.address()));
        lead.setCity(blankToNull(r.city()));
        lead.setPhone(blankToNull(r.phone()));
        lead.setEmail(blankToNull(r.email()));
        lead.setWebsite(blankToNull(r.website()));
        lead.setLatitude(r.latitude());
        lead.setLongitude(r.longitude());
        if (r.websiteStatus() != null) lead.setWebsiteStatus(r.websiteStatus());
        if (r.status() != null) lead.setStatus(r.status());
        // A website URL implies the lead has a site, unless the caller said otherwise.
        if (lead.getWebsite() != null && r.websiteStatus() == null) lead.setWebsiteStatus(WebsiteStatus.HAS_SITE);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
