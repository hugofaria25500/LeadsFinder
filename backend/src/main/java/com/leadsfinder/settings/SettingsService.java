package com.leadsfinder.settings;

import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Stores app settings in the local SQLite file.
 * The Google API key lives only here (on this PC) and is never sent back to the UI.
 */
@Service
@Transactional
public class SettingsService {

    private static final String GOOGLE_KEY = "google.apiKey";

    private final AppSettingRepository repository;

    public SettingsService(AppSettingRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public Optional<String> googleApiKey() {
        return repository.findById(GOOGLE_KEY).map(AppSetting::getValue);
    }

    public void setGoogleApiKey(String key) {
        AppSetting setting = repository.findById(GOOGLE_KEY).orElseGet(() -> new AppSetting(GOOGLE_KEY, key));
        setting.setValue(key);
        repository.save(setting);
    }

    public void clearGoogleApiKey() {
        repository.deleteById(GOOGLE_KEY);
    }
}
