package com.leadsfinder.lead;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** A free-text note attached to a lead. */
@Entity
@Table(name = "lead_notes")
public class LeadNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "lead_id", nullable = false)
    private Long leadId;

    @Column(nullable = false)
    private String content;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected LeadNote() { } // required by JPA

    public LeadNote(Long leadId, String content) {
        this.leadId = leadId;
        this.content = content;
    }

    public Long getId() { return id; }
    public Long getLeadId() { return leadId; }
    public String getContent() { return content; }
    public Instant getCreatedAt() { return createdAt; }
}
