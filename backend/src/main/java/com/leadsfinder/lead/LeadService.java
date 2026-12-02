package com.leadsfinder.lead;

import com.leadsfinder.analyzer.SiteReport;
import com.leadsfinder.search.FoundBusiness;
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
    private static final Set<String> SORTABLE = Set.of("name", "city", "status", "nextFollowUp", "opportunityScore", "createdAt", "updatedAt");
    private static final int MAX_PAGE_SIZE = 100;

    private final LeadRepository repository;
    private final LeadNoteRepository notes;
    private final StatusChangeRepository history;

    public LeadService(LeadRepository repository, LeadNoteRepository notes, StatusChangeRepository history) {
        this.repository = repository;
        this.notes = notes;
        this.history = history;
    }

    @Transactional(readOnly = true)
    public Page<Lead> search(String text, LeadStatus status, Integer minScore, int page, int size, String sortBy, boolean desc) {
        // Clamp the inputs so a client cannot ask for a huge page or a negative one.
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        String sortField = SORTABLE.contains(sortBy) ? sortBy : "createdAt";
        Sort sort = Sort.by(desc ? Sort.Direction.DESC : Sort.Direction.ASC, sortField);
        return repository.findAll(filter(text, status, minScore), PageRequest.of(Math.max(page, 0), safeSize, sort));
    }

    @Transactional(readOnly = true)
    public List<Lead> mapPoints() {
        return repository.findByLatitudeIsNotNullAndLongitudeIsNotNull(PageRequest.of(0, 2000));
    }

    @Transactional(readOnly = true)
    public Lead get(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Lead " + id + " not found"));
    }

    public Lead create(LeadRequest request) {
        Lead lead = new Lead();
        apply(lead, request);
        Lead saved = repository.save(lead);
        history.save(new StatusChange(saved.getId(), null, saved.getStatus())); // first history row
        return saved;
    }

    public Lead update(Long id, LeadRequest request) {
        Lead lead = get(id);
        LeadStatus before = lead.getStatus();
        apply(lead, request);
        recordIfChanged(lead, before);
        return lead; // changes are saved automatically at the end of the transaction
    }

    /** Saves a business found by a provider as a new lead, unless it was imported before. */
    public boolean importFound(FoundBusiness found) {
        if (repository.existsBySourceAndExternalId(found.source(), found.externalId())) {
            return false;
        }
        Lead lead = new Lead();
        lead.setName(found.name());
        lead.setCategory(found.category());
        lead.setAddress(found.address());
        lead.setCity(found.city());
        lead.setPhone(found.phone());
        lead.setEmail(found.email());
        lead.setWebsite(found.website());
        // OSM data is incomplete: no website tag means "unknown", not "has no website".
        lead.setWebsiteStatus(found.website() != null ? WebsiteStatus.HAS_SITE : WebsiteStatus.UNKNOWN);
        lead.setLatitude(found.latitude());
        lead.setLongitude(found.longitude());
        lead.setSource(found.source());
        lead.setExternalId(found.externalId());
        Lead saved = repository.save(lead);
        history.save(new StatusChange(saved.getId(), null, saved.getStatus()));
        return true;
    }

    /** Stores the result of a website analysis on the lead. */
    public Lead saveAnalysis(Long id, SiteReport report) {
        Lead lead = get(id);
        lead.setSiteScore(report.score());
        lead.setSiteQuality(report.quality());
        lead.setSiteReasons(String.join("\n", report.reasons()));
        lead.setSiteCheckedAt(java.time.Instant.now());
        // An address that does not work is still the address the business gave, so keep its status as is.
        if (report.quality() != SiteQuality.UNREACHABLE) lead.setWebsiteStatus(WebsiteStatus.HAS_SITE);
        return lead;
    }

    /** Moves a lead to another pipeline stage (kanban drag-and-drop). */
    public Lead changeStatus(Long id, LeadStatus status) {
        Lead lead = get(id);
        LeadStatus before = lead.getStatus();
        lead.setStatus(status);
        recordIfChanged(lead, before);
        return lead;
    }

    public void delete(Long id) {
        Lead lead = get(id); // 404 if it does not exist
        // Remove the lead's notes and history first (SQLite foreign keys are not enforced by default).
        notes.deleteByLeadId(id);
        history.deleteByLeadId(id);
        repository.delete(lead);
    }

    @Transactional(readOnly = true)
    public List<LeadNote> notesOf(Long leadId) {
        get(leadId);
        return notes.findByLeadIdOrderByCreatedAtDesc(leadId);
    }

    public LeadNote addNote(Long leadId, String content) {
        get(leadId);
        return notes.save(new LeadNote(leadId, content.trim()));
    }

    public void deleteNote(Long leadId, Long noteId) {
        LeadNote note = notes.findById(noteId).filter(n -> n.getLeadId().equals(leadId))
                .orElseThrow(() -> new NotFoundException("Note " + noteId + " not found"));
        notes.delete(note);
    }

    @Transactional(readOnly = true)
    public List<StatusChange> historyOf(Long leadId) {
        get(leadId);
        return history.findByLeadIdOrderByChangedAtDesc(leadId);
    }

    /** Writes a history row only when the stage really changed. */
    private void recordIfChanged(Lead lead, LeadStatus before) {
        if (before != lead.getStatus()) {
            history.save(new StatusChange(lead.getId(), before, lead.getStatus()));
        }
    }

    /** Builds the optional filters: free text over name/city/category, and exact status. */
    private Specification<Lead> filter(String text, LeadStatus status, Integer minScore) {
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
            if (minScore != null) {
                parts.add(cb.greaterThanOrEqualTo(root.get("opportunityScore"), minScore));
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
        lead.setNextFollowUp(r.nextFollowUp()); // null clears the follow-up
        if (r.websiteStatus() != null) lead.setWebsiteStatus(r.websiteStatus());
        if (r.status() != null) lead.setStatus(r.status());
        // A website URL implies the lead has a site, unless the caller said otherwise.
        if (lead.getWebsite() != null && r.websiteStatus() == null) lead.setWebsiteStatus(WebsiteStatus.HAS_SITE);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
