# API Documentation

OpenAPI JSON is available at `GET /api/v1/openapi.json`. The legacy `/api` prefix remains available for existing consumers.

## Endpoints

| Method | Versioned path | Purpose |
|---|---|---|
| `GET` | `/api/v1/health` | Checks API/database connectivity |
| `GET` | `/api/v1/studio` | Returns the full persisted Studio snapshot |
| `PATCH` | `/api/v1/studio/{resource}` | Applies record upserts/deletions |
| `GET` | `/api/v1/fonts` | Lists registered font metadata |
| `POST` | `/api/v1/fonts` | Uploads a font file and registers it (`multipart/form-data`: `name`, `languages` JSON array, `fontFile`) |
| `PATCH` | `/api/v1/fonts/{id}` | Updates a font name or `Active`/`Disabled` status |
| `DELETE` | `/api/v1/fonts/{id}` | Deletes font metadata and uploaded file |
| `GET` | `/api/v1/fonts/{id}/file` | Serves the uploaded font file to previews and the builder |
| `GET` | `/api/v1/contents` | Lists Gujarati content snippets |
| `POST` | `/api/v1/contents` | Creates a Gujarati content snippet |
| `PATCH` | `/api/v1/contents/{id}` | Updates a Gujarati content snippet |
| `DELETE` | `/api/v1/contents/{id}` | Deletes a Gujarati content snippet |
| `GET` | `/api/v1/assets` | Lists uploaded assets |
| `POST` | `/api/v1/assets` | Uploads an SVG, PNG, or WEBP asset (`multipart/form-data`: asset metadata and `assetFile`, max 20 MB) |
| `PATCH` | `/api/v1/assets/{id}` | Updates asset metadata |
| `DELETE` | `/api/v1/assets/{id}` | Deletes an asset and its file |
| `DELETE` | `/api/v1/assets` | Deletes multiple assets (`{ "ids": ["uuid"] }`) |
| `GET` | `/api/v1/assets/{id}/file` | Serves the uploaded asset for preview or download |
| `PUT` | `/api/v1/assets/{id}/file` | Replaces the uploaded asset file |
| `GET` | `/api/v1/wedding-events` | Lists wedding event presets |
| `POST` | `/api/v1/wedding-events` | Creates a wedding event preset |
| `PATCH` | `/api/v1/wedding-events/{id}` | Updates event names, description, time, icon, or active status |
| `DELETE` | `/api/v1/wedding-events/{id}` | Deletes a wedding event preset |
| `GET` | `/api/v1/categories` | Lists template categories and assigned-template counts |
| `POST` | `/api/v1/categories` | Creates a template category |
| `PATCH` | `/api/v1/categories/{id}` | Updates a category |
| `DELETE` | `/api/v1/categories/{id}` | Deletes a category when no templates are assigned |
| `GET` | `/api/v1/settings` | Reads the singleton Studio settings record |
| `PATCH` | `/api/v1/settings` | Updates one or more Studio settings |

Supported `resource` values are `templates`, `extractionHistory`, `extractedElements`, `assets`, `fonts`, `contents`, `events`, `categories`, `users`, `activities`, and `settings`. Generic Studio writes for `events`, `categories`, and `settings` are rejected; use their dedicated endpoints.

The same paths are served with `/api` instead of `/api/v1` for compatibility.

## Update payload and responses

```json
{
  "upsert": [{ "id": "record-id", "name": "Example" }],
  "deleteIds": ["old-record-id"]
}
```

`GET /studio` returns the existing raw snapshot shape. Successful `PATCH` requests return `204 No Content`; these contracts are intentionally unchanged.

Template updates are validated against the existing Kankotri template type and written transactionally to the normalized `templates`, `template_pages`, `template_elements`, `template_tags`, `template_tag_mappings`, and `template_versions` tables. The UI's original template/page/element IDs and shape are preserved. Save Draft and Publish wait for the database write before showing success; publishing persists `PUBLISHED` status and a version snapshot. Template CRUD does not read or write `studio_records`; legacy template payloads in that table are left untouched and are not loaded. Gujarati content and asset updates must use their dedicated module endpoints; generic Studio resource writes for those modules are rejected.

Font registration accepts TTF, OTF, WOFF, and WOFF2 files up to 15 MB, verifies the file signature, stores binaries under `FONT_STORAGE_DIR`, and stores metadata in the normalized `fonts` table. Existing metadata-only fonts are retained during migration without a file URL; they must be uploaded again to use them as actual webfonts.

Gujarati content CRUD is stored in the dedicated `gujarati_contents` table. Startup applies additive migration `004_gujarati_content_module.sql` and copies existing `studio_records` content into the new table once; the legacy rows are left untouched and are not used after migration. Create requests require `title`, `gujaratiText`, `category`, and `writingStyle`; `tags`, `transliteration`, and `englishTranslation` default to empty values. Updates accept any non-empty subset of editable fields. The API assigns IDs and initializes `usageCount` to zero, preserving that field during updates.

Asset CRUD uses the existing `assets` table created by `002_template_module.sql`, matching the supplied SQL design. File binaries are stored locally under `ASSET_STORAGE_DIR` (default `uploads/assets`); SVG, PNG, and WEBP uploads are validated and limited to 20 MB. Existing assets in `studio_records` are deliberately not imported or used.

Wedding event presets use `wedding_event_presets`, created by additive migration `005_wedding_events.sql`; the supplied SQL design did not contain a suitable event table. Create requests require Gujarati and English names; default time, description, icon key, and active status are validated. Event records are not imported from or persisted to `studio_records`; the Studio snapshot includes them from the dedicated table.

Template categories use the existing `template_categories` table created by `002_template_module.sql`. Migration `006_category_module.sql` adds the Gujarati label and featured flag without replacing the table. Template counts come from the related `templates` rows. A category with assigned templates cannot be deleted; move or delete those templates first. Category records are not imported from or written to `studio_records`.

Studio settings use the new singleton `app_settings` table from migration `007_settings_module.sql`; the supplied SQL schema did not have a settings table. The migration copies the latest legacy settings record into the singleton when present, preserving supported values, and inserts defaults otherwise. The Settings screen reads and updates settings through the dedicated API; generic Studio writes are rejected.

Errors use the following shape. The `error` string is retained as a compatibility alias for older clients.

```json
{
  "success": false,
  "message": "Invalid request.",
  "error": "Invalid request.",
  "errors": [{ "field": "upsert.0.id", "message": "Duplicate id in resource payload." }]
}
```

Validation errors return `400`; missing routes return `404`; record conflicts return `409`; unexpected server failures return a generic `500` message. Responses include an `X-Request-Id` for log correlation.
