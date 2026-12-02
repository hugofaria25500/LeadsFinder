package com.leadsfinder.lead;

import java.time.Instant;

public record StatusChangeResponse(LeadStatus from, LeadStatus to, Instant changedAt) {
    public static StatusChangeResponse from(StatusChange c) {
        return new StatusChangeResponse(c.getFromStatus(), c.getToStatus(), c.getChangedAt());
    }
}
