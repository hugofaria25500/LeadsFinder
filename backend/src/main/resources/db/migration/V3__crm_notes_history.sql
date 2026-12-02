-- Date of the next planned contact (ISO date, e.g. 2026-12-20).
ALTER TABLE leads ADD COLUMN next_follow_up TEXT;

-- Free-text notes written while working a lead.
CREATE TABLE lead_notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id    INTEGER NOT NULL REFERENCES leads (id),
    content    TEXT    NOT NULL,
    created_at TEXT    NOT NULL
);
CREATE INDEX ix_lead_notes_lead ON lead_notes (lead_id);

-- Every pipeline stage change, so we can see how a lead moved over time.
CREATE TABLE lead_status_changes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id     INTEGER NOT NULL REFERENCES leads (id),
    from_status TEXT,                -- null for the first status of a new lead
    to_status   TEXT    NOT NULL,
    changed_at  TEXT    NOT NULL
);
CREATE INDEX ix_lead_status_changes_lead ON lead_status_changes (lead_id);
