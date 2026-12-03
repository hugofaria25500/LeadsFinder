-- Business costs (domains, subscriptions, tools...). Amounts are in cents. company_id optionally ties a cost to a lead.
CREATE TABLE expenses (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL,
    amount_cents INTEGER NOT NULL,
    start_date   TEXT    NOT NULL,            -- yyyy-mm-dd; the day the cost starts (or happened, for ONCE)
    recurrence   TEXT    NOT NULL,            -- ONCE | MONTHLY | YEARLY
    end_date     TEXT,                        -- last day a recurring cost applies (NULL = still running)
    company_id   INTEGER,                     -- optional lead this cost belongs to
    created_at   TEXT    NOT NULL
);
CREATE INDEX idx_expenses_company ON expenses(company_id);
