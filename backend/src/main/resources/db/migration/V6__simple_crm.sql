-- The app was simplified: Category > Company (the company IS the opportunity).
-- The old lead tables are dropped; there was no real user data in them.
DROP TABLE IF EXISTS lead_status_changes;
DROP TABLE IF EXISTS lead_notes;
DROP TABLE IF EXISTS leads;
DROP TABLE IF EXISTS app_settings;

-- A group of companies you are prospecting, e.g. "Dental clinics".
CREATE TABLE categories (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    color      TEXT NOT NULL DEFAULT 'indigo',   -- one of a few UI colour names
    created_at TEXT NOT NULL
);
-- Two categories cannot share a name (ignoring upper/lower case).
CREATE UNIQUE INDEX ux_categories_name ON categories (name COLLATE NOCASE);

-- A company you may sell to, with the opportunity you are chasing.
CREATE TABLE companies (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id    INTEGER NOT NULL REFERENCES categories (id),
    name           TEXT NOT NULL,
    contact_name   TEXT,
    phone          TEXT,
    email          TEXT,
    website        TEXT,
    opportunity    TEXT,                          -- what you want to sell, e.g. "New website"
    value          INTEGER,                       -- expected deal value in euros
    status         TEXT NOT NULL DEFAULT 'NEW',   -- NEW | CONTACTED | MEETING | PROPOSAL | WON | LOST
    next_follow_up TEXT,                          -- ISO date
    created_at     TEXT NOT NULL,
    updated_at     TEXT NOT NULL
);
CREATE INDEX ix_companies_category ON companies (category_id);
CREATE INDEX ix_companies_status ON companies (status);

-- Timeline of a company: your notes and automatic "status changed" entries.
CREATE TABLE company_notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL REFERENCES companies (id),
    content    TEXT    NOT NULL,
    automatic  INTEGER NOT NULL DEFAULT 0,        -- 1 = written by the app, 0 = written by you
    created_at TEXT    NOT NULL
);
CREATE INDEX ix_company_notes_company ON company_notes (company_id);
