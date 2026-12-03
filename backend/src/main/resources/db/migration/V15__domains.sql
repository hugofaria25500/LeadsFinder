-- Website domains you manage for clients. expires_on = the day the paid year ends (the renewal is due).
CREATE TABLE domains (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL,            -- e.g. clinicasol.pt (lower case)
    company_id   INTEGER,                     -- the client (a lead) it belongs to, optional
    registrar    TEXT,                        -- where it is registered, optional
    registered_on TEXT   NOT NULL,            -- yyyy-mm-dd
    expires_on   TEXT    NOT NULL,            -- yyyy-mm-dd
    annual_cents INTEGER,                     -- what one year costs you, in cents (NULL = not reported)
    created_at   TEXT    NOT NULL
);
CREATE UNIQUE INDEX idx_domains_name ON domains(name);
CREATE INDEX idx_domains_company ON domains(company_id);
