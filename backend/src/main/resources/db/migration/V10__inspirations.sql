-- Websites you like and want to take ideas from. The preview image is stored inline as a small data URL.
CREATE TABLE inspirations (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT NOT NULL,
    url        TEXT NOT NULL,
    tags       TEXT NOT NULL DEFAULT '',   -- comma separated, lower case
    notes      TEXT,
    image      TEXT,                       -- data:image/...;base64,... (NULL = no preview)
    created_at TEXT NOT NULL
);
