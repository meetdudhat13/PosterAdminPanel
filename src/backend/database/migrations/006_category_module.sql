ALTER TABLE template_categories
    ADD COLUMN IF NOT EXISTS name_gu VARCHAR(150) NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE template_categories
SET name_gu = name
WHERE name_gu = '';
