package com.leadsfinder.crm;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;

/** A lead: a company you may sell to. The company itself is the opportunity you track. */
@Entity
@Table(name = "companies")
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "category_id", nullable = false)
    private Long categoryId;

    @Column(nullable = false)
    private String name;

    @Column(name = "contact_name")
    private String contactName;
    private String phone;
    private String email;
    private String website;
    private String location;      // free text, e.g. "Porto"
    private Integer potential;    // your own rating, 0 to 10 (null = not rated)
    @Column(name = "sale_cents")
    private Long saleCents;       // what a WON lead was sold for, in cents (null = not reported)
    @Column(length = 2000)
    private String notes;         // free-form notes about the lead

    @Column(name = "lead_date", nullable = false)
    private LocalDate leadDate;   // the day the lead was added (editable)

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CompanyStatus status = CompanyStatus.NEW;

    @Column(name = "next_follow_up")
    private LocalDate nextFollowUp;

    @Enumerated(EnumType.STRING)
    @Column(name = "next_action")
    private NextAction nextAction;  // what to do next (null = nothing chosen)

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    // Timestamps are filled automatically on insert/update.
    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getContactName() { return contactName; }
    public void setContactName(String contactName) { this.contactName = contactName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public Integer getPotential() { return potential; }
    public void setPotential(Integer potential) { this.potential = potential; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDate getLeadDate() { return leadDate; }
    public void setLeadDate(LocalDate leadDate) { this.leadDate = leadDate; }
    public CompanyStatus getStatus() { return status; }
    /** A sale value only makes sense for a won lead, so moving to any other status forgets it. */
    public void setStatus(CompanyStatus status) {
        this.status = status;
        if (status != CompanyStatus.WON) this.saleCents = null;
    }
    /** Cents -> euros for the API (null stays null). */
    public static java.math.BigDecimal euros(Long cents) { return cents == null ? null : java.math.BigDecimal.valueOf(cents, 2); }
    public Long getSaleCents() { return saleCents; }
    public void setSaleCents(Long saleCents) { this.saleCents = saleCents; }
    public LocalDate getNextFollowUp() { return nextFollowUp; }
    public void setNextFollowUp(LocalDate nextFollowUp) { this.nextFollowUp = nextFollowUp; }
    public NextAction getNextAction() { return nextAction; }
    public void setNextAction(NextAction nextAction) { this.nextAction = nextAction; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
