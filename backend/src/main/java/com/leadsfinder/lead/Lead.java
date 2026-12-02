package com.leadsfinder.lead;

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

/** Database row for one lead. Never sent to the UI directly: see LeadResponse. */
@Entity
@Table(name = "leads")
public class Lead {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;
    private String category;
    private String address;
    private String city;
    private String phone;
    private String email;
    private String website;

    @Enumerated(EnumType.STRING)
    @Column(name = "website_status", nullable = false)
    private WebsiteStatus websiteStatus = WebsiteStatus.UNKNOWN;

    private Double latitude;
    private Double longitude;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LeadSource source = LeadSource.MANUAL;

    @Column(name = "external_id")
    private String externalId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LeadStatus status = LeadStatus.NEW;

    @Column(name = "next_follow_up")
    private LocalDate nextFollowUp;

    @Column(name = "site_score")
    private Integer siteScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "site_quality")
    private SiteQuality siteQuality;

    @Column(name = "site_reasons")
    private String siteReasons; // one reason per line

    @Column(name = "site_checked_at")
    private Instant siteCheckedAt;

    @Column(name = "opportunity_score", nullable = false)
    private int opportunityScore;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    // Timestamps are filled automatically on insert/update.
    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
        updatedAt = createdAt;
        opportunityScore = OpportunityScorer.score(this);
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
        opportunityScore = OpportunityScorer.score(this); // always in sync with the lead's data
    }

    /** Recomputes the score (used at startup so existing rows follow the current rules). */
    public void refreshScore() {
        opportunityScore = OpportunityScorer.score(this);
    }

    // --- getters / setters (plain Java so the code stays easy to read) ---
    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public WebsiteStatus getWebsiteStatus() { return websiteStatus; }
    public void setWebsiteStatus(WebsiteStatus websiteStatus) { this.websiteStatus = websiteStatus; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public LeadSource getSource() { return source; }
    public void setSource(LeadSource source) { this.source = source; }
    public String getExternalId() { return externalId; }
    public void setExternalId(String externalId) { this.externalId = externalId; }
    public LeadStatus getStatus() { return status; }
    public void setStatus(LeadStatus status) { this.status = status; }
    public LocalDate getNextFollowUp() { return nextFollowUp; }
    public void setNextFollowUp(LocalDate nextFollowUp) { this.nextFollowUp = nextFollowUp; }
    public Integer getSiteScore() { return siteScore; }
    public void setSiteScore(Integer siteScore) { this.siteScore = siteScore; }
    public SiteQuality getSiteQuality() { return siteQuality; }
    public void setSiteQuality(SiteQuality siteQuality) { this.siteQuality = siteQuality; }
    public String getSiteReasons() { return siteReasons; }
    public void setSiteReasons(String siteReasons) { this.siteReasons = siteReasons; }
    public Instant getSiteCheckedAt() { return siteCheckedAt; }
    public void setSiteCheckedAt(Instant siteCheckedAt) { this.siteCheckedAt = siteCheckedAt; }
    public int getOpportunityScore() { return opportunityScore; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
