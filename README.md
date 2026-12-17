# Poster Admin Panel

React 19 and Express 5/TypeScript application for the Poster Admin design studio. The browser accesses PostgreSQL only through the backend API.

## Local setup

Requirements: Node.js 22+ and PostgreSQL 14+.

1. Install dependencies with `npm install`.
2. Create a PostgreSQL database for the application.
3. Copy `.env.example` to `.env` and set `DATABASE_URL` to the local database. Keep real credentials out of source control.
4. Start the API with `npm run backend:dev`.
5. Start Vite in another terminal with `npm run dev`.

The backend runs the existing schema migration plus additive module migrations during startup. Templates are created and managed directly in the normalized template tables; their CRUD does not read or write `studio_records`. Font and Gujarati content records are imported into their module tables where applicable, with original rows retained. The Asset Library uses the existing `assets` table from the supplied SQL schema; asset CRUD does not use `studio_records`. Uploaded font and asset files are saved in `FONT_STORAGE_DIR` (`uploads/fonts`) and `ASSET_STORAGE_DIR` (`uploads/assets`) respectively. There is no runtime mock-data fallback.

## Architecture

The frontend keeps its existing TypeScript feature/component structure. A shared Axios client and Studio API service centralize endpoint paths and HTTP behavior. The Express backend uses a feature module for Studio, with domain repository contracts, an application service, PostgreSQL infrastructure, and presentation routes/controllers.

Versioned API routes are available under `/api/v1`; existing `/api` paths remain supported. The OpenAPI specification is served at `/api/v1/openapi.json`. See [architecture](docs/architecture.md), [backend structure](docs/backend-structure.md), [frontend structure](docs/frontend-structure.md), [API documentation](docs/api-documentation.md), and [database design](docs/database-design.md).

## Configuration and security

Backend settings are validated centrally at startup. `FRONTEND_URL` is the preferred CORS setting; `CORS_ORIGIN` remains a supported alias. `VITE_API_BASE_URL` can be an API origin, `/api`, or `/api/v1`; the default is `/api/v1`, routed by Vite's `/api` proxy to `BACKEND_TARGET`.

The application currently has no authentication system. The Studio user/role records are not access-control credentials; adding authentication requires a separate product/security design.

## Commands

- `npm run dev` — Vite development server.
- `npm run backend:dev` — Express API with watch mode.
- `npm run build` — TypeScript checks and production frontend build.
- `npm run lint` — Oxlint.
- `npm test` — isolated backend API integration test using a mocked database pool.
