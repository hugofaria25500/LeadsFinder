package com.leadsfinder.settings;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Settings endpoints. The API key is WRITE-ONLY: the UI can set or remove it, never read it back. */
@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    public record SettingsResponse(boolean googleConfigured) {
    }

    /** Google keys are letters, digits, "-" and "_"; the strict pattern also keeps odd characters out of headers. */
    public record GoogleKeyRequest(
            @NotBlank @Size(min = 20, max = 200) @Pattern(regexp = "^[A-Za-z0-9_-]+$") String apiKey) {
    }

    private final SettingsService settings;

    public SettingsController(SettingsService settings) {
        this.settings = settings;
    }

    @GetMapping
    public SettingsResponse get() {
        return new SettingsResponse(settings.googleApiKey().isPresent());
    }

    @PutMapping("/google-api-key")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void setGoogleKey(@Valid @RequestBody GoogleKeyRequest request) {
        settings.setGoogleApiKey(request.apiKey());
    }

    @DeleteMapping("/google-api-key")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearGoogleKey() {
        settings.clearGoogleApiKey();
    }
}
