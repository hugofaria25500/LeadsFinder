-- A lead is a business we might sell a website/app to.
CREATE TABLE leads (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT    NOT NULL,
    category       TEXT,                              -- e.g. "dentist", "physiotherapy"
    address        TEXT,
    city           TEXT,
    phone          TEXT,
    email          TEXT,
    website        TEXT,
    website_status TEXT    NOT NULL DEFAULT 'UNKNOWN', -- UNKNOWN | NOT_FOUND | HAS_SITE
    latitude       REAL,
    longitude      REAL,
    source         TEXT    NOT NULL DEFAULT 'MANUAL',  -- MANUAL | OSM | GOOGLE
    external_id    TEXT,                               -- id in the source system (used to avoid duplicates)
    status         TEXT    NOT NULL DEFAULT 'NEW',     -- pipeline stage
    created_at     TEXT    NOT NULL,
    updated_at     TEXT    NOT NULL
);

-- The same business imported twice from the same source must not create two rows.
CREATE UNIQUE INDEX ux_leads_source_external
    ON leads (source, external_id) WHERE external_id IS NOT NULL;
CREATE INDEX ix_leads_status ON leads (status);
