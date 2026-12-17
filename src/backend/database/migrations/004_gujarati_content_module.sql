CREATE TABLE IF NOT EXISTS gujarati_contents (
    id TEXT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    gujarati_text TEXT NOT NULL,
    transliteration TEXT NOT NULL DEFAULT '',
    english_translation TEXT NOT NULL DEFAULT '',
    category VARCHAR(40) NOT NULL CHECK (category IN (
        'Ganesh Vandana',
        'Wedding Invitation',
        'Family Invitation',
        'Wedding Blessings',
        'Tahuko',
        'Closing Messages',
        'Event Names',
        'Reception Messages'
    )),
    writing_style VARCHAR(20) NOT NULL CHECK (writing_style IN (
        'Traditional',
        'Poetic',
        'Formal',
        'Modern'
    )),
    tags TEXT[] NOT NULL DEFAULT '{}',
    usage_count INTEGER NOT NULL DEFAULT 0 CHECK (usage_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_gujarati_contents_category
    ON gujarati_contents (category);

CREATE INDEX IF NOT EXISTS idx_gujarati_contents_updated_at
    ON gujarati_contents (updated_at DESC);

CREATE TABLE IF NOT EXISTS gujarati_content_data_migrations (
    migration_key TEXT PRIMARY KEY,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
