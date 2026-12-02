package com.leadsfinder.lead;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** One row of history: a lead moved from one pipeline stage to another. */
@Entity
@Table(name = "lead_status_changes")
public class StatusChange {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "lead_id", nullable = false)
    private Long leadId;

    @Enumerated(EnumType.STRING)
    @Column(name = "from_status")
    private LeadStatus fromStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "to_status", nullable = false)
    private LeadStatus toStatus;

    @Column(name = "changed_at", nullable = false)
    private Instant changedAt = Instant.now();

    protected StatusChange() { } // required by JPA

    public StatusChange(Long leadId, LeadStatus fromStatus, LeadStatus toStatus) {
        this.leadId = leadId;
        this.fromStatus = fromStatus;
        this.toStatus = toStatus;
    }

    public Long getId() { return id; }
    public Long getLeadId() { return leadId; }
    public LeadStatus getFromStatus() { return fromStatus; }
    public LeadStatus getToStatus() { return toStatus; }
    public Instant getChangedAt() { return changedAt; }
}
