CREATE TABLE IF NOT EXISTS app_settings (
    id TEXT PRIMARY KEY CHECK (id = 'default'),
    studio_name VARCHAR(150) NOT NULL DEFAULT 'Festival Poster Maker',
    default_page_width INTEGER NOT NULL DEFAULT 420 CHECK (default_page_width BETWEEN 1 AND 10000),
    default_page_height INTEGER NOT NULL DEFAULT 594 CHECK (default_page_height BETWEEN 1 AND 10000),
    export_dpi VARCHAR(3) NOT NULL DEFAULT '300' CHECK (export_dpi IN ('300', '600')),
    ocr_engine VARCHAR(50) NOT NULL DEFAULT 'Gujarati Hybrid OCR v2'
        CHECK (ocr_engine IN ('Gujarati Hybrid OCR v2', 'High-Accuracy Vision OCR')),
    android_release_channel VARCHAR(20) NOT NULL DEFAULT 'Production'
        CHECK (android_release_channel IN ('Production', 'Beta Staging')),
    auto_save_drafts BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO app_settings (
    id,
    studio_name,
    default_page_width,
    default_page_height,
    export_dpi,
    ocr_engine,
    android_release_channel,
    auto_save_drafts
)
SELECT
    'default',
    COALESCE(NULLIF(LEFT(payload->>'studioName', 150), ''), 'Festival Poster Maker'),
    CASE
        WHEN payload->>'defaultPageWidth' ~ '^[0-9]{1,5}$'
             AND (payload->>'defaultPageWidth')::INTEGER BETWEEN 1 AND 10000
        THEN (payload->>'defaultPageWidth')::INTEGER
        ELSE 420
    END,
    CASE
        WHEN payload->>'defaultPageHeight' ~ '^[0-9]{1,5}$'
             AND (payload->>'defaultPageHeight')::INTEGER BETWEEN 1 AND 10000
        THEN (payload->>'defaultPageHeight')::INTEGER
        ELSE 594
    END,
    CASE WHEN payload->>'exportDpi' IN ('300', '600') THEN payload->>'exportDpi' ELSE '300' END,
    CASE
        WHEN payload->>'ocrEngine' IN ('Gujarati Hybrid OCR v2', 'High-Accuracy Vision OCR')
        THEN payload->>'ocrEngine'
        ELSE 'Gujarati Hybrid OCR v2'
    END,
    CASE
        WHEN payload->>'androidReleaseChannel' IN ('Production', 'Beta Staging')
        THEN payload->>'androidReleaseChannel'
        ELSE 'Production'
    END,
    CASE WHEN payload->>'autoSaveDrafts' IN ('true', 'false')
         THEN (payload->>'autoSaveDrafts')::BOOLEAN
         ELSE FALSE
    END
FROM studio_records
WHERE resource = 'settings'
ORDER BY updated_at DESC
LIMIT 1
ON CONFLICT (id) DO NOTHING;

INSERT INTO app_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;
