-- How good a sales opportunity the lead is (0-100). Recalculated by the app whenever a lead changes.
ALTER TABLE leads ADD COLUMN opportunity_score INTEGER NOT NULL DEFAULT 0;
CREATE INDEX ix_leads_opportunity ON leads (opportunity_score);
