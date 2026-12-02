package com.leadsfinder.lead;

import java.time.Instant;

public record NoteResponse(Long id, String content, Instant createdAt) {
    public static NoteResponse from(LeadNote n) {
        return new NoteResponse(n.getId(), n.getContent(), n.getCreatedAt());
    }
}
