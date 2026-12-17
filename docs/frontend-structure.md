# Frontend Structure

The frontend remains React 19 with TypeScript and the existing `src/` layout. Feature screens and styling have not been reorganized, avoiding a UI behavior change.

```text
src/
  app/                 App shell and route metadata
  components/          Shared UI, layout, and artwork
  features/            Templates, builder, assets, PDF review, etc.
  services/
    api/
      clients/         Shared Axios instance
      endpoints/       Centralized endpoint paths
      interceptors/    Request IDs and shared HTTP error handling
    modules/studio/    Studio snapshot/update API service
    modules/fonts/     Font list, upload, update, and delete API service
    modules/content/   Gujarati content CRUD API service
    modules/assets/    Asset list, upload, metadata update, file replacement, and delete API service
  store/               StudioProvider and shared UI/editor state
  types/               Shared frontend domain types
```

The Studio API service returns the existing raw snapshot and accepts an optional `AbortSignal`. API endpoints are never assembled inside feature components. The single Axios client supports normal JSON requests and caller-provided multipart requests without forcing a multipart content type, allowing the browser to set the correct boundary.

The Studio bootstrap fetches fonts, Gujarati content, and assets through their dedicated module APIs rather than generic snapshot persistence. Uploaded font-face rules are mounted globally so registered fonts continue to work in the builder after leaving the Font Library screen.

No authentication token is attached because the current backend has no authentication flow. Interceptors retain Axios error details and do not trigger UI notifications or token refreshes.
