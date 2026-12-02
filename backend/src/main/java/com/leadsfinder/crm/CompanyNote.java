package com.leadsfinder.crm;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** One entry in a company's timeline: a note you wrote, or an automatic "status changed" line. */
@Entity
@Table(name = "company_notes")
public class CompanyNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(nullable = false)
    private String content;

    @Column(nullable = false)
    private boolean automatic;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected CompanyNote() { } // required by JPA

    public CompanyNote(Long companyId, String content, boolean automatic) {
        this.companyId = companyId;
        this.content = content;
        this.automatic = automatic;
    }

    public Long getId() { return id; }
    public Long getCompanyId() { return companyId; }
    public String getContent() { return content; }
    public boolean isAutomatic() { return automatic; }
    public Instant getCreatedAt() { return createdAt; }
}
