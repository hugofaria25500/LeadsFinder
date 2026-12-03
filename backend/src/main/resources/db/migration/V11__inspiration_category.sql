-- Inspirations now live inside a category. Existing ones move to the first category; if there is none they cannot be shown, so they go.
ALTER TABLE inspirations ADD COLUMN category_id INTEGER;
UPDATE inspirations SET category_id = (SELECT MIN(id) FROM categories);
DELETE FROM inspirations WHERE category_id IS NULL;
CREATE INDEX idx_inspirations_category ON inspirations(category_id);
