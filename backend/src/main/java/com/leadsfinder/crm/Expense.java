package com.leadsfinder.crm;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;

/** A business cost: a domain, a subscription, a tool... once, every month or every year. */
@Entity
@Table(name = "expenses")
public class Expense {

    public enum Recurrence { ONCE, MONTHLY, YEARLY }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    /** Cents, so sums never suffer from floating point rounding. */
    @Column(name = "amount_cents", nullable = false)
    private long amountCents;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Recurrence recurrence = Recurrence.ONCE;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "company_id")
    private Long companyId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected Expense() { } // required by JPA

    public static Expense create() { return new Expense(); }

    /**
     * Does this cost fall in the given month? A one-off cost only in its own month; a monthly one in every month from
     * the start month to the end month; a yearly one in the start month of each year in that range.
     */
    public boolean occursIn(YearMonth month) {
        YearMonth first = YearMonth.from(startDate);
        if (month.isBefore(first)) return false;
        if (recurrence != Recurrence.ONCE && endDate != null && month.isAfter(YearMonth.from(endDate))) return false;
        return switch (recurrence) {
            case ONCE -> month.equals(first);
            case MONTHLY -> true;
            case YEARLY -> first.until(month, java.time.temporal.ChronoUnit.MONTHS) % 12 == 0;
        };
    }

    /** Cents spent from the start until (and including) the given month. */
    public long spentUpTo(YearMonth now) {
        long total = 0;
        for (YearMonth m = YearMonth.from(startDate); !m.isAfter(now); m = m.plusMonths(1)) {
            if (occursIn(m)) total += amountCents;
            if (recurrence == Recurrence.ONCE) break; // nothing more can happen after the first month
        }
        return total;
    }

    /** What this cost adds to the monthly bill right now (yearly costs are spread over 12 months); 0 when not running. */
    public long monthlyCentsAt(YearMonth now) {
        if (recurrence == Recurrence.ONCE || YearMonth.from(startDate).isAfter(now)) return 0;
        if (endDate != null && YearMonth.from(endDate).isBefore(now)) return 0;
        return recurrence == Recurrence.MONTHLY ? amountCents : Math.round(amountCents / 12.0);
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public long getAmountCents() { return amountCents; }
    public void setAmountCents(long amountCents) { this.amountCents = amountCents; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public Recurrence getRecurrence() { return recurrence; }
    public void setRecurrence(Recurrence recurrence) { this.recurrence = recurrence; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public Long getCompanyId() { return companyId; }
    public void setCompanyId(Long companyId) { this.companyId = companyId; }
    public Instant getCreatedAt() { return createdAt; }
}
