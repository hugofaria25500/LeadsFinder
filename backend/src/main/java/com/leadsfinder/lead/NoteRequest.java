package com.leadsfinder.lead;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Body for adding a note. */
public record NoteRequest(@NotBlank @Size(max = 2000) String content) {
}
