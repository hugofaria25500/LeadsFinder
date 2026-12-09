package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.CompanyRequest;
import com.leadsfinder.web.BadRequestException;
import com.leadsfinder.web.NotFoundException;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business logic for companies and their notes. Controllers call this; this calls the repositories. */
@Service
@Transactional
public class CompanyService {

    // Only these columns may be used for sorting, so clients cannot sort by arbitrary fields.
    private static final Set<String> SORTABLE = Set.of("name", "status", "leadDate", "potential", "nextFollowUp", "updatedAt", "createdAt");
    private static final int MAX_PAGE_SIZE = 100;

    private final CompanyRepository companies;
    private final CompanyNoteRepository notes;
    private final CategoryService categories;
    private final ExpenseRepository expenses;
    private final DomainRepository domains;
    private final ProjectRepository projects;

    public CompanyService(CompanyRepository companies, CompanyNoteRepository notes, CategoryService categories,
                          ExpenseRepository expenses, DomainRepository domains,
                          ProjectRepository projects) {
        this.expenses = expenses;
        this.domains = domains;
        this.projects = projects;
        this.companies = companies;
        this.notes = notes;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public Page<Company> search(Long categoryId, String text, CompanyStatus status, LocalDate from, LocalDate to,
                                boolean dueOnly, int page, int size, String sortBy, boolean desc) {
        // Clamp the inputs so a client cannot ask for a huge page or a negative one.
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        // Default: by lead (creation) date. Editing a lead never changes that date, so it never moves in the list.
        String field = SORTABLE.contains(sortBy) ? sortBy : "leadDate";
        Sort sort = Sort.by(desc ? Sort.Direction.DESC : Sort.Direction.ASC, field);
        // Leads of the same day are listed by location A-Z (ignoring case).
        if (field.equals("leadDate")) sort = sort.and(Sort.by(Sort.Order.asc("location").ignoreCase()));
        // "id" is a tie-breaker: without it, rows with equal values could repeat or vanish between pages.
        sort = sort.and(Sort.by("id"));
        return companies.findAll(filter(categoryId, text, status, from, to, dueOnly), PageRequest.of(Math.max(page, 0), safeSize, sort));
    }

    @Transactional(readOnly = true)
    public Company get(Long id) {
        return companies.findById(id).orElseThrow(() -> new NotFoundException("Company " + id + " not found"));
    }

    public Company create(CompanyRequest request) {
        categories.get(request.categoryId()); // 404 if the category does not exist
        Company company = new Company();
        apply(company, request);
        return companies.save(company);
    }

    public Company update(Long id, CompanyRequest request) {
        Company company = get(id);
        categories.get(request.categoryId());
        CompanyStatus before = company.getStatus();
        apply(company, request);
        logStatusChange(company, before);
        return company; // saved automatically at the end of the transaction
    }

    /** Quick status change (used by the dropdown in the table). */
    public Company changeStatus(Long id, CompanyStatus status) {
        Company company = get(id);
        CompanyStatus before = company.getStatus();
        company.setStatus(status);
        logStatusChange(company, before);
        return company;
    }

    /** The costs stay (money was still spent) but no longer point at a lead that is gone. */
    private void unlinkExpenses(Long companyId) {
        expenses.findByCompanyId(companyId).forEach(e -> e.setCompanyId(null));
        domains.findByCompanyId(companyId).forEach(d -> d.setCompanyId(null));
        projects.findByCompanyId(companyId).forEach(p -> p.setCompanyId(null));
    }

    public void delete(Long id) {
        Company company = get(id);
        unlinkExpenses(id);
        notes.deleteByCompanyId(id); // SQLite foreign keys are not enforced by default, so clean up ourselves
        companies.delete(company);
    }

    // ---------- notes ----------

    @Transactional(readOnly = true)
    public List<CompanyNote> notesOf(Long companyId) {
        get(companyId);
        return notes.findByCompanyIdOrderByCreatedAtDescIdDesc(companyId);
    }

    public CompanyNote addNote(Long companyId, String content) {
        get(companyId);
        return notes.save(new CompanyNote(companyId, content.trim(), false));
    }

    public void deleteNote(Long companyId, Long noteId) {
        CompanyNote note = notes.findById(noteId).filter(n -> n.getCompanyId().equals(companyId))
                .orElseThrow(() -> new NotFoundException("Note " + noteId + " not found"));
        notes.delete(note);
    }

    /** Removes the whole history of a lead (your notes and the automatic status lines). The lead itself stays. */
    public void clearNotes(Long companyId) {
        get(companyId); // 404 if the lead does not exist
        notes.deleteByCompanyId(companyId);
    }

    // ---------- helpers ----------

    /**
     * Optional filters: category, free text over the visible fields, exact status, lead date range (inclusive),
     * and "due only" = open leads whose next-contact date is today or earlier.
     */
    private Specification<Company> filter(Long categoryId, String text, CompanyStatus status,
                                          LocalDate from, LocalDate to, boolean dueOnly) {
        return (root, query, cb) -> {
            List<Predicate> parts = new ArrayList<>();
            if (categoryId != null) {
                parts.add(cb.equal(root.get("categoryId"), categoryId));
            }
            if (text != null && !text.isBlank()) {
                // Escape LIKE wildcards typed by the user so "%" is searched literally.
                String escaped = text.trim().toLowerCase().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
                String pattern = "%" + escaped + "%";
                parts.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern, '\\'),
                        cb.like(cb.lower(root.get("contactName")), pattern, '\\'),
                        cb.like(cb.lower(root.get("phone")), pattern, '\\'),
                        cb.like(cb.lower(root.get("email")), pattern, '\\'),
                        cb.like(cb.lower(root.get("website")), pattern, '\\'),
                        cb.like(cb.lower(root.get("location")), pattern, '\\'),
                        cb.like(cb.lower(root.get("notes")), pattern, '\\')));
            }
            if (status != null) {
                parts.add(cb.equal(root.get("status"), status));
            }
            if (from != null) parts.add(cb.greaterThanOrEqualTo(root.<LocalDate>get("leadDate"), from));
            if (to != null) parts.add(cb.lessThanOrEqualTo(root.<LocalDate>get("leadDate"), to));
            if (dueOnly) {
                parts.add(cb.lessThanOrEqualTo(root.<LocalDate>get("nextFollowUp"), LocalDate.now()));
                parts.add(root.get("status").in(Arrays.stream(CompanyStatus.values()).filter(CompanyStatus::isOpen).toList()));
            }
            return cb.and(parts.toArray(new Predicate[0]));
        };
    }

    /** Adds an automatic timeline entry when the status really changed. */
    private void logStatusChange(Company company, CompanyStatus before) {
        if (before != company.getStatus()) {
            notes.save(new CompanyNote(company.getId(), "Status: " + before + " → " + company.getStatus(), true));
        }
    }

    /** Copies the request onto the entity. Blank text becomes null; an unset status keeps its current value. */
    private void apply(Company company, CompanyRequest r) {
        // Minimum to be able to reach the lead: a phone number or an email.
        if (blankToNull(r.phone()) == null && blankToNull(r.email()) == null) {
            throw new BadRequestException("Provide at least a phone number or an email");
        }
        company.setCategoryId(r.categoryId());
        company.setName(r.name().trim());
        company.setContactName(blankToNull(r.contactName()));
        company.setPhone(blankToNull(r.phone()));
        company.setEmail(blankToNull(r.email()));
        company.setWebsite(blankToNull(r.website()));
        company.setLocation(blankToNull(r.location()));
        company.setPotential(r.potential());
        company.setNotes(blankToNull(r.notes()));
        company.setLeadDate(r.leadDate());
        company.setNextFollowUp(r.nextFollowUp()); // null clears the follow-up
        company.setNextAction(r.nextAction());     // null clears the next action
        if (r.status() != null) company.setStatus(r.status());
        // Euros -> cents (the DTO allows at most 2 decimals). Kept only for won leads; setStatus already clears it otherwise.
        company.setSaleCents(company.getStatus() == CompanyStatus.WON && r.saleValue() != null
                ? r.saleValue().movePointRight(2).longValueExact() : null);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
