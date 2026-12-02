package com.leadsfinder.lead;

import jakarta.validation.constraints.NotNull;

/** Body for moving a lead to another pipeline stage (used by the kanban board). */
public record StatusRequest(@NotNull LeadStatus status) {
}
