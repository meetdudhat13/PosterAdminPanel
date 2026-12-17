# Architecture

The application remains a single Vite/React TypeScript project with an Express 5 API under `src/backend`. This preserves the established build, deployment, and UI conventions while giving the API and frontend clearer module boundaries.

## Backend request flow

`server.ts` initializes the existing PostgreSQL connection and migration, then constructs the Studio module. `app.ts` installs request logging, Helmet, CORS, JSON parsing, rate limiting, not-found handling, and centralized errors. `routes/index.ts` mounts the module under `/api/v1` and the backwards-compatible `/api` prefix.

The Studio route validates input before calling a controller. The controller maps HTTP input/output and invokes the application service; the service depends on the domain `StudioRepository` interface; `PostgresStudioRepository` implements that interface with the injected `pg` pool. Wedding event and category routes use their own validators, controllers, services, and repository implementations, injected at startup with the same shared PostgreSQL pool. Domain and application code do not import Express or PostgreSQL implementations.

## Frontend request flow

Feature screens and the Studio provider call `services/modules/studio/studio.api.ts`. It uses the shared Axios instance and centralized endpoint constants. Request interceptors attach a correlation ID. Response interceptors preserve Axios response/error details, surface API error messages, and provide safe network/status defaults; they do not show UI notifications or invent a token refresh flow.

## Boundaries and decisions

- UI screens and styling remain in their current feature/component locations.
- `StudioProvider` still owns shared editor/UI state and the existing delta-persistence workflow.
- The PDF extraction workflow remains a UI simulation; there is no existing file-processing backend to move.
- The application has no authentication implementation. The user/role records are Studio data and do not provide authorization, so no token or login behavior was added.
- PostgreSQL `pg` remains in place. Templates, assets, fonts, Gujarati content, categories, events, and settings use dedicated tables/repositories; remaining general Studio resources continue using the existing JSONB store. Template CRUD and Publish use the normalized template tables only; legacy template JSONB rows are not read or imported.
- The Asset Library uses the existing `assets` table from `002_template_module.sql` and local file storage, with dedicated list, upload, metadata update, replacement, download, and delete endpoints.
- Wedding Events use the dedicated `wedding_event_presets` table from additive migration `005_wedding_events.sql`; reads and writes never use `studio_records`.
- Categories use the existing `template_categories` table, extended additively by `006_category_module.sql`; CRUD never reads or writes `studio_records`. Category deletion is blocked while templates reference it.
- Studio settings use the singleton `app_settings` table created by `007_settings_module.sql`; the latest legacy settings are copied during migration when present, while runtime reads and updates use only the settings module.
- Existing template/page/element IDs remain the API identifiers through `legacy_id` columns; UUIDs are used for relational keys. UI-specific template fields stay in `template_metadata`, page backgrounds in `background_config`, and full element configuration in `element_config`.
- There is no Prisma schema or migration history to transition. The additive migration does not drop tables or modify the original migration.
- Redis, queues, and feature modules without existing behavior are not introduced.

## Configuration and errors

Backend environment variables are parsed once in `src/backend/config/env.ts`. Pino and Pino HTTP provide structured, redacted request/error logging and request IDs. API errors use `{ success: false, message, error, errors }`; the `error` alias maintains compatibility with the previous client contract. Unexpected errors return a generic message, without stack traces.

For local development, set backend variables in `.env` using `.env.example`. The Vite proxy forwards `/api` to `BACKEND_TARGET`; `VITE_API_BASE_URL` accepts an origin, `/api`, or `/api/v1` prefix.
