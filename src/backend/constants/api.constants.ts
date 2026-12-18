export const API_VERSION = '/api/v1';
export const LEGACY_API_PREFIX = '/api';

export const API_ROUTES = {
  HEALTH: '/health',
  STUDIO: '/studio',
  STUDIO_RESOURCE: '/studio/:resource',
  TEMPLATES: '/templates',
  FONTS: '/fonts',
  FONT_BY_ID: '/fonts/:id',
  FONT_FILE: '/fonts/:id/file',
  CONTENTS: '/contents',
  CONTENT_BY_ID: '/contents/:id',
  ASSETS: '/assets',
  ASSET_BY_ID: '/assets/:id',
  ASSET_FILE: '/assets/:id/file',
  WEDDING_EVENTS: '/wedding-events',
  WEDDING_EVENT_BY_ID: '/wedding-events/:id',
  CATEGORIES: '/categories',
  CATEGORY_BY_ID: '/categories/:id',
  SETTINGS: '/settings',
  OPENAPI: '/openapi.json',
} as const;
