package com.leadsfinder.crm;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;

/** A website domain you manage for a client, with the day its paid year ends. */
@Entity
@Table(name = "domains")
public class Domain {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "company_id")
    private Long companyId;

    private String registrar;

    @Column(name = "registered_on", nullable = false)
    private LocalDate registeredOn;

    @Column(name = "expires_on", nullable = false)
    private LocalDate expiresOn;

    /** Cost of one year in cents; null = not reported (then it adds nothing to the costs). */
    @Column(name = "annual_cents")
    private Long annualCents;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected Domain() { } // required by JPA

    public static Domain create() { return new Domain(); }

    /**
     * The domain as a yearly cost, so it flows into the totals, the chart and the per-sale cost like any other cost.
     * One payment at registration and one at every renewal; the last paid year ends on expiresOn, so the cost stops
     * one month before it (the next renewal has not been paid yet). Null when no yearly cost was reported.
     */
    public Expense asYearlyCost() {
        if (annualCents == null || annualCents <= 0) return null;
        Expense e = Expense.create();
        e.setName("Domínio " + name);
        e.setAmountCents(annualCents);
        e.setStartDate(registeredOn);
        e.setRecurrence(Expense.Recurrence.YEARLY);
        e.setEndDate(expiresOn.minusMonths(1));
        e.setCompanyId(companyId);
        return e;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Long getCompanyId() { return companyId; }
    public void setCompanyId(Long companyId) { this.companyId = companyId; }
    public String getRegistrar() { return registrar; }
    public void setRegistrar(String registrar) { this.registrar = registrar; }
    public LocalDate getRegisteredOn() { return registeredOn; }
    public void setRegisteredOn(LocalDate registeredOn) { this.registeredOn = registeredOn; }
    public LocalDate getExpiresOn() { return expiresOn; }
    public void setExpiresOn(LocalDate expiresOn) { this.expiresOn = expiresOn; }
    public Long getAnnualCents() { return annualCents; }
    public void setAnnualCents(Long annualCents) { this.annualCents = annualCents; }
    public Instant getCreatedAt() { return createdAt; }
}
