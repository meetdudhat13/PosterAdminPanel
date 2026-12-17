export const STUDIO_ENDPOINTS = {
  HEALTH: '/health',
  SNAPSHOT: '/studio',
  RESOURCE: (resource: string) => `/studio/${encodeURIComponent(resource)}`,
} as const;

export const FONT_ENDPOINTS = {
  BASE: '/fonts',
  BY_ID: (id: string) => `/fonts/${encodeURIComponent(id)}`,
  FILE: (id: string) => `/fonts/${encodeURIComponent(id)}/file`,
} as const;

export const CONTENT_ENDPOINTS = {
  BASE: '/contents',
  BY_ID: (id: string) => `/contents/${encodeURIComponent(id)}`,
} as const;

export const ASSET_ENDPOINTS = {
  BASE: '/assets',
  BY_ID: (id: string) => `/assets/${encodeURIComponent(id)}`,
  FILE: (id: string) => `/assets/${encodeURIComponent(id)}/file`,
} as const;

export const WEDDING_EVENT_ENDPOINTS = {
  BASE: '/wedding-events',
  BY_ID: (id: string) => `/wedding-events/${encodeURIComponent(id)}`,
} as const;

export const CATEGORY_ENDPOINTS = {
  BASE: '/categories',
  BY_ID: (id: string) => `/categories/${encodeURIComponent(id)}`,
} as const;

export const SETTINGS_ENDPOINTS = {
  BASE: '/settings',
} as const;
