-- Simpler lead fields: the "opportunity" text becomes free-form notes, the expected value is gone,
-- and every lead gets a date (the day it was added, editable).
ALTER TABLE companies RENAME COLUMN opportunity TO notes;
ALTER TABLE companies DROP COLUMN value;
ALTER TABLE companies ADD COLUMN lead_date TEXT;
-- Existing rows: use the day they were created (first 10 characters of the ISO timestamp).
UPDATE companies SET lead_date = substr(created_at, 1, 10);
CREATE INDEX ix_companies_lead_date ON companies (lead_date);
