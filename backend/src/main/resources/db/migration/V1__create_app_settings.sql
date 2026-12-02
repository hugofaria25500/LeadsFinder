-- Key/value store for app settings (e.g. default niche, search radius, optional API keys).
CREATE TABLE app_settings (
    key   TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
);
