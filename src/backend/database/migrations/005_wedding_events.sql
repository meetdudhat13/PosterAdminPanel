CREATE TABLE IF NOT EXISTS wedding_event_presets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_gu VARCHAR(150) NOT NULL,
    name_en VARCHAR(150) NOT NULL,
    default_time VARCHAR(80) NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    icon_key VARCHAR(50) NOT NULL DEFAULT 'kalash-motif',
    display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_wedding_event_presets_order
    ON wedding_event_presets (display_order, created_at);

CREATE INDEX IF NOT EXISTS idx_wedding_event_presets_active
    ON wedding_event_presets (is_active);
