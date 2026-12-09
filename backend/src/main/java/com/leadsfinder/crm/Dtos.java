package com.leadsfinder.crm;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Every request/response shape of the API in one place.
 * Requests carry the validation rules (enforced by the server whatever the UI does);
 * responses keep database internals out of the API.
 */
public final class Dtos {

    private Dtos() { }

    // ---------- categories ----------

    public record CategoryRequest(
            @NotBlank @Size(max = 60) String name,
            // Only a few colour names the UI knows, so nothing else can be stored.
            @NotBlank @Pattern(regexp = "^(indigo|blue|teal|emerald|amber|rose|violet|slate)$") String color) {
    }

    /** companyCount = all companies in the category; openCount = those not won/lost yet. */
    public record CategoryResponse(Long id, String name, String color, long companyCount, long openCount) {
    }

    // ---------- statistics and sales ----------

    /** One row of the "by category" table. */
    public record CategoryStat(Long id, String name, String color, long total, long open, long won, long lost) {
    }

    /** New leads and won leads in one calendar month ("2026-12"). */
    public record MonthStat(String month, long created, long won) {
    }

    /**
     * Everything the statistics page shows. conversionRate = won / (won + lost) in percent (null until one lead is closed);
     * averagePotential only counts rated leads (null when none); potentialCounts[n] = leads rated n (0 to 10).
     */
    public record StatsResponse(long total, long open, long won, long lost, Double conversionRate,
                                Double averagePotential, long rated, long withWebsite, long overdue,
                                Map<CompanyStatus, Long> byStatus, List<CategoryStat> byCategory,
                                List<MonthStat> perMonth, long[] potentialCounts) {
    }

    /** A won lead for the "Vendas" page. saleValue = what it was sold for (null = not reported); wonAt = when it became Won. */
    public record SaleResponse(Long id, String name, String contactName, String phone, Integer potential, BigDecimal saleValue,
                              BigDecimal costs, // what the costs tied to this lead added up to so far
                              Long categoryId, String categoryName, String categoryColor, Instant wonAt) {
    }

    // ---------- domains ----------

    public record DomainRequest(
            @NotBlank @Size(max = 253) String name,
            Long companyId,                       // the client (a won lead), optional
            @Size(max = 100) String registrar,
            @NotNull LocalDate registeredOn,
            @NotNull LocalDate expiresOn,
            @DecimalMin("0") @Digits(integer = 8, fraction = 2) BigDecimal annualCost) {
    }

    /** daysLeft = days until the expiry (negative once it has expired). */
    public record DomainResponse(Long id, String name, Long companyId, String companyName, String registrar,
                                 LocalDate registeredOn, LocalDate expiresOn, BigDecimal annualCost, long daysLeft) {
    }

    // ---------- projects ----------

    public record ProjectRequest(
            @NotBlank @Size(max = 150) String name,
            Long companyId,                       // required when creating
            LocalDate deadline,
            @Size(max = 2000) String notes,
            @Size(max = 20) List<@NotBlank @Size(max = 200) String> steps) { // first tasks, only used when creating
    }

    public record TaskRequest(@NotBlank @Size(max = 200) String title) {
    }

    public record TaskDoneRequest(@NotNull Boolean done) {
    }

    public record TaskResponse(Long id, String title, boolean done) {
    }

    /** daysLeft = days until the deadline (negative once it passed), null without a deadline. */
    public record ProjectResponse(Long id, String name, Long companyId, String companyName, Long categoryId,
                                  String categoryName, String categoryColor, LocalDate deadline, Long daysLeft,
                                  String notes, Instant createdAt, List<TaskResponse> tasks) {
    }

    // ---------- expenses and finance ----------

    public record ExpenseRequest(
            @NotBlank @Size(max = 100) String name,
            @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal amount,
            @NotNull LocalDate startDate,
            @NotNull Expense.Recurrence recurrence,
            LocalDate endDate,   // only used by recurring costs
            Long companyId) {    // optional lead (a sale) this cost belongs to
    }

    /** spent = what this cost has added up to so far (all its months until today). */
    public record ExpenseResponse(Long id, String name, BigDecimal amount, LocalDate startDate, Expense.Recurrence recurrence,
                                  LocalDate endDate, Long companyId, String companyName, BigDecimal spent) {
    }

    public record FinanceMonth(String month, BigDecimal revenue, BigDecimal costs) {
    }

    /** revenue = all sales reported; costs = everything spent until today; monthlyCost = the recurring bill right now. */
    public record FinanceResponse(BigDecimal revenue, BigDecimal costs, BigDecimal profit, BigDecimal monthlyCost,
                                  List<FinanceMonth> perMonth) {
    }

    // ---------- inspirations ----------

    public record InspirationRequest(
            @NotNull Long categoryId,
            @NotBlank @Size(max = 120) String title,
            // Only http(s) links, so a saved "javascript:" address can never become a clickable link.
            @NotBlank @Size(max = 500) @Pattern(regexp = "^https?://.+") String url,
            @Size(max = 1000) String notes,
            // Small preview picture as a data URL (the UI shrinks it first); only image types we render are accepted.
            @Size(max = 600000) @Pattern(regexp = "^(data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+)?$") String image) {
    }

    public record InspirationResponse(Long id, Long categoryId, String title, String url, String notes, String image,
                                      Instant createdAt) {
    }

    // ---------- companies ----------

    public record CompanyRequest(
            @NotNull Long categoryId,
            @NotBlank @Size(max = 200) String name,
            @Size(max = 100) String contactName,
            @Size(max = 40) String phone,
            @Email @Size(max = 200) String email,
            // Only http(s) URLs: blocks javascript:, file: and similar schemes.
            @Size(max = 500) @Pattern(regexp = "^https?://.+", message = "must start with http:// or https://") String website,
            @Size(max = 200) String location,
            @Min(0) @Max(10) Integer potential,
            // Sale value in euros, up to 8 digits and 2 decimals; only kept while the status is WON.
            @DecimalMin("0") @Digits(integer = 8, fraction = 2) BigDecimal saleValue,
            @Size(max = 2000) String notes,
            @NotNull LocalDate leadDate,
            CompanyStatus status,
            NextAction nextAction,
            LocalDate nextFollowUp) {
    }

    public record CompanyResponse(
            Long id, Long categoryId, String name, String contactName, String phone, String email, String website,
            String location, Integer potential, BigDecimal saleValue, String notes, LocalDate leadDate, CompanyStatus status,
            NextAction nextAction, LocalDate nextFollowUp, Instant createdAt, Instant updatedAt) {

        public static CompanyResponse from(Company c) {
            return new CompanyResponse(c.getId(), c.getCategoryId(), c.getName(), c.getContactName(), c.getPhone(),
                    c.getEmail(), c.getWebsite(), c.getLocation(), c.getPotential(), Company.euros(c.getSaleCents()), c.getNotes(), c.getLeadDate(), c.getStatus(),
                    c.getNextAction(), c.getNextFollowUp(), c.getCreatedAt(), c.getUpdatedAt());
        }
    }

    public record StatusRequest(@NotNull CompanyStatus status) {
    }

    // ---------- notes ----------

    public record NoteRequest(@NotBlank @Size(max = 2000) String content) {
    }

    public record NoteResponse(Long id, String content, boolean automatic, Instant createdAt) {
        public static NoteResponse from(CompanyNote n) {
            return new NoteResponse(n.getId(), n.getContent(), n.isAutomatic(), n.getCreatedAt());
        }
    }

    // ---------- dashboard ----------

    /** A company whose follow-up date has arrived, with its category name for display. */
    public record DueItem(Long id, String name, Long categoryId, String categoryName, CompanyStatus status,
                          LocalDate nextFollowUp) {
    }

    public record DashboardResponse(
            long totalCompanies, long openCompanies,
            Map<CompanyStatus, Long> byStatus, java.util.List<DueItem> followUpsDue) {
    }
}
