# Database Design

The application uses PostgreSQL through the existing `pg` connection pool. The original JSONB table remains in use for Studio resources except templates, fonts, Gujarati content, assets, wedding events, categories, and settings:

```text
studio_records
  resource    TEXT
  id          TEXT
  payload     JSONB
  updated_at  TIMESTAMPTZ
  PRIMARY KEY (resource, id)

INDEX studio_records_resource_updated_idx (resource, updated_at DESC)
```

Templates now use the normalized schema in `002_template_module.sql`: `template_categories`, `templates`, `template_tags`, `template_tag_mappings`, `template_pages`, `template_elements`, and `template_versions`, with the supporting `assets` and `fonts` tables from the supplied design. Foreign keys cascade page, element, tag-mapping, and version deletion with their template. Categories and assets referenced by templates use `RESTRICT` and `SET NULL` according to the supplied script.

UUIDs are used for internal relational keys. Additional `legacy_id` columns preserve existing non-UUID identifiers exposed to the UI. `template_metadata` retains UI fields with no matching SQL columns (style, author, source type, usage count, and original date strings); page backgrounds and complete editable element state are stored in `background_config` and `element_config`. Template tags are normalized and linked through the mapping table. Each upsert writes a version snapshot.

At startup, `src/backend/database/connection.ts` applies the original migration and then the additive module migrations. Template CRUD reads and writes only the normalized tables described above; legacy template payloads in `studio_records` are neither queried nor imported. Other module records are copied only where a migration explicitly provides that behavior, and original JSONB rows are retained. Remaining general Studio resources continue using `studio_records`.

The supplied schema's `fonts` table backs the Font Library API. Migration `003_font_module.sql` adds legacy identifiers and JSONB metadata for frontend-specific properties; it makes `storage_key` nullable only so existing metadata-only legacy entries can be retained without pretending they have an uploaded file. New registrations require a verified font binary, stored under the configured local font storage directory.

The supplied `assets` table backs the Asset Library API. Its existing `metadata` JSONB column retains UI-specific fields such as category, style, color, tags, and preview settings; the relational columns store type, MIME type, dimensions, file size, and storage location. SVG, PNG, and WEBP binaries are saved under `ASSET_STORAGE_DIR`. Asset operations never read from or write to `studio_records`; older JSONB asset records are left in place but not consumed by the new module.

The supplied schema has no suitable wedding-event table. Additive migration `005_wedding_events.sql` creates `wedding_event_presets` with Gujarati/English names, default time, description, icon key, display order, activation status, and timestamps. Event CRUD and Studio snapshot reads use this dedicated table exclusively; no old event records are copied from or queried in `studio_records`.

Template categories use the existing `template_categories` table from `002_template_module.sql`. Additive migration `006_category_module.sql` adds Gujarati name and featured columns and fills blank Gujarati labels with the category's English name. The API computes template counts by joining `templates`; foreign-key references prevent deleting categories still assigned to templates. Category CRUD and snapshot reads use only `template_categories` and `templates`, not `studio_records`.

The supplied schema has no settings table. Additive migration `007_settings_module.sql` creates the singleton `app_settings` table for workspace name, canvas dimensions, export DPI, OCR engine, Android release channel, and draft autosave. It imports the latest legacy settings payload once when available; the application thereafter reads and updates settings only through this table and never uses `studio_records` for settings at runtime.

No table is dropped, and the original migration remains unchanged. The SQL script supplied for design was made safe to rerun in the new migration by using idempotent table/index/trigger creation. PostgreSQL remains the source of truth; configure `DATABASE_URL` and pool/SSL settings with `.env` based on `.env.example`.
