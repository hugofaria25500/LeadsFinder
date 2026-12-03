package com.leadsfinder.crm;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** A website saved as inspiration for the sites you will build for leads. */
@Entity
@Table(name = "inspirations")
public class Inspiration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "category_id", nullable = false)
    private Long categoryId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String url;

    /** Comma separated, lower case, e.g. "restaurante,minimalista". */
    @Column(nullable = false)
    private String tags = "";

    private String notes;

    /** Small preview picture as a data URL; null when none. */
    private String image;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected Inspiration() { } // required by JPA

    public Long getId() { return id; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public Instant getCreatedAt() { return createdAt; }

    public static Inspiration create() { return new Inspiration(); }
}
