-- Result of the last website analysis of a lead.
ALTER TABLE leads ADD COLUMN site_score      INTEGER;  -- 0-100, higher = better site
ALTER TABLE leads ADD COLUMN site_quality    TEXT;     -- UNREACHABLE | POOR | FAIR | GOOD
ALTER TABLE leads ADD COLUMN site_reasons    TEXT;     -- one reason per line
ALTER TABLE leads ADD COLUMN site_checked_at TEXT;
