package com.leadsfinder.lead;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/**
 * What the UI sends to create or update a lead.
 * Every limit below is enforced by the server, whatever the UI does.
 */
public record LeadRequest(
        @NotBlank @Size(max = 200) String name,
        @Size(max = 100) String category,
        @Size(max = 300) String address,
        @Size(max = 100) String city,
        @Size(max = 40) String phone,
        @Email @Size(max = 200) String email,
        // Only http(s) URLs: blocks javascript:, file: and similar schemes.
        @Size(max = 500) @Pattern(regexp = "^https?://.+", message = "must start with http:// or https://") String website,
        WebsiteStatus websiteStatus,
        @DecimalMin("-90") @DecimalMax("90") Double latitude,
        @DecimalMin("-180") @DecimalMax("180") Double longitude,
        LeadStatus status,
        LocalDate nextFollowUp) {
}
