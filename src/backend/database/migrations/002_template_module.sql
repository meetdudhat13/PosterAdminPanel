CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    asset_type VARCHAR(30) NOT NULL CHECK (asset_type IN (
        'BACKGROUND', 'DECORATION', 'FRAME', 'ICON', 'ILLUSTRATION',
        'IMAGE', 'THUMBNAIL', 'PREVIEW'
    )),
    storage_key TEXT NOT NULL UNIQUE,
    file_url TEXT NOT NULL,
    mime_type VARCHAR(100),
    width INTEGER CHECK (width IS NULL OR width > 0),
    height INTEGER CHECK (height IS NULL OR height > 0),
    file_size BIGINT CHECK (file_size IS NULL OR file_size >= 0),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS template_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    thumbnail_asset_id UUID REFERENCES assets(id) ON DELETE SET NULL,
    display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES template_categories(id) ON DELETE RESTRICT,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    description TEXT,
    thumbnail_asset_id UUID REFERENCES assets(id) ON DELETE SET NULL,
    preview_asset_id UUID REFERENCES assets(id) ON DELETE SET NULL,
    language_code VARCHAR(10) NOT NULL DEFAULT 'gu'
        CHECK (language_code ~ '^[a-z]{2,3}(-[A-Za-z0-9]+)*$'),
    orientation VARCHAR(20) NOT NULL DEFAULT 'PORTRAIT'
        CHECK (orientation IN ('PORTRAIT', 'LANDSCAPE', 'SQUARE')),
    page_count INTEGER NOT NULL DEFAULT 1 CHECK (page_count > 0),
    width INTEGER NOT NULL CHECK (width > 0),
    height INTEGER NOT NULL CHECK (height > 0),
    is_premium BOOLEAN NOT NULL DEFAULT FALSE,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (price >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    template_metadata JSONB NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(template_metadata) = 'object'),
    legacy_id TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS template_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(80) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS template_tag_mappings (
    template_id UUID NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES template_tags(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (template_id, tag_id)
);

CREATE TABLE IF NOT EXISTS fonts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    family VARCHAR(100) NOT NULL,
    language_code VARCHAR(10) NOT NULL DEFAULT 'gu'
        CHECK (language_code ~ '^[a-z]{2,3}(-[A-Za-z0-9]+)*$'),
    font_weight INTEGER NOT NULL DEFAULT 400 CHECK (font_weight BETWEEN 100 AND 900),
    font_style VARCHAR(20) NOT NULL DEFAULT 'NORMAL'
        CHECK (font_style IN ('NORMAL', 'ITALIC', 'OBLIQUE')),
    storage_key TEXT NOT NULL UNIQUE,
    format VARCHAR(20) NOT NULL CHECK (format IN ('TTF', 'OTF', 'WOFF', 'WOFF2')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS template_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL CHECK (page_number > 0),
    name VARCHAR(100),
    width INTEGER NOT NULL CHECK (width > 0),
    height INTEGER NOT NULL CHECK (height > 0),
    background_config JSONB NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(background_config) = 'object'),
    legacy_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_template_page_number UNIQUE (template_id, page_number)
);

CREATE TABLE IF NOT EXISTS template_elements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id UUID NOT NULL REFERENCES template_pages(id) ON DELETE CASCADE,
    element_type VARCHAR(30) NOT NULL CHECK (element_type IN (
        'TEXT', 'IMAGE', 'SHAPE', 'DECORATION', 'SVG', 'QR_CODE'
    )),
    name VARCHAR(100),
    asset_id UUID REFERENCES assets(id) ON DELETE SET NULL,
    element_config JSONB NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(element_config) = 'object'),
    z_index INTEGER NOT NULL DEFAULT 0,
    is_editable BOOLEAN NOT NULL DEFAULT TRUE,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    legacy_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS template_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL CHECK (version_number > 0),
    snapshot_data JSONB NOT NULL CHECK (jsonb_typeof(snapshot_data) = 'object'),
    change_summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_template_version UNIQUE (template_id, version_number)
);

ALTER TABLE templates ADD COLUMN IF NOT EXISTS template_metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE templates ADD COLUMN IF NOT EXISTS legacy_id TEXT;
ALTER TABLE template_pages ADD COLUMN IF NOT EXISTS legacy_id TEXT;
ALTER TABLE template_elements ADD COLUMN IF NOT EXISTS legacy_id TEXT;

UPDATE templates SET legacy_id = id::text WHERE legacy_id IS NULL;
UPDATE template_pages SET legacy_id = id::text WHERE legacy_id IS NULL;
UPDATE template_elements SET legacy_id = id::text WHERE legacy_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_templates_legacy_id ON templates (legacy_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_template_pages_legacy_id ON template_pages (template_id, legacy_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_template_elements_legacy_id ON template_elements (page_id, legacy_id);

CREATE INDEX IF NOT EXISTS idx_categories_active ON template_categories (is_active);
CREATE INDEX IF NOT EXISTS idx_categories_display_order ON template_categories (display_order);
CREATE INDEX IF NOT EXISTS idx_templates_category_id ON templates (category_id);
CREATE INDEX IF NOT EXISTS idx_templates_status ON templates (status);
CREATE INDEX IF NOT EXISTS idx_templates_language ON templates (language_code);
CREATE INDEX IF NOT EXISTS idx_templates_premium ON templates (is_premium);
CREATE INDEX IF NOT EXISTS idx_templates_category_status ON templates (category_id, status);
CREATE INDEX IF NOT EXISTS idx_template_tag_mappings_tag_id ON template_tag_mappings (tag_id);
CREATE INDEX IF NOT EXISTS idx_template_pages_template_id ON template_pages (template_id);
CREATE INDEX IF NOT EXISTS idx_template_elements_page_id ON template_elements (page_id);
CREATE INDEX IF NOT EXISTS idx_template_elements_asset_id ON template_elements (asset_id);
CREATE INDEX IF NOT EXISTS idx_template_elements_z_index ON template_elements (page_id, z_index);
CREATE INDEX IF NOT EXISTS idx_assets_type ON assets (asset_type);
CREATE INDEX IF NOT EXISTS idx_assets_active ON assets (is_active);
CREATE INDEX IF NOT EXISTS idx_fonts_language ON fonts (language_code);
CREATE INDEX IF NOT EXISTS idx_fonts_active ON fonts (is_active);
CREATE INDEX IF NOT EXISTS idx_template_versions_template_id ON template_versions (template_id);

DO $$
BEGIN
    CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON template_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TRIGGER trg_assets_updated_at BEFORE UPDATE ON assets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TRIGGER trg_templates_updated_at BEFORE UPDATE ON templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TRIGGER trg_fonts_updated_at BEFORE UPDATE ON fonts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TRIGGER trg_template_pages_updated_at BEFORE UPDATE ON template_pages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TRIGGER trg_template_elements_updated_at BEFORE UPDATE ON template_elements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
