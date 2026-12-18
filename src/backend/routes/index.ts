import { Router } from 'express';
import { API_ROUTES, API_VERSION, LEGACY_API_PREFIX } from '../constants/api.constants.ts';
import type { Router as ExpressRouter } from 'express';

const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Poster Admin Panel API',
    version: '1.0.0',
  },
  servers: [{ url: API_VERSION }],
  paths: {
    [`${API_ROUTES.HEALTH}`]: {
      get: { summary: 'Check API and database health', responses: { '200': { description: 'Healthy' } } },
    },
    [`${API_ROUTES.STUDIO}`]: {
      get: { summary: 'Get the persisted studio snapshot', responses: { '200': { description: 'Studio snapshot' } } },
    },
    [`${API_ROUTES.STUDIO_RESOURCE}`]: {
      patch: {
        summary: 'Apply upserts and deletions to a studio resource',
        parameters: [{ name: 'resource', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Changes saved' }, '400': { description: 'Invalid request' } },
      },
    },
    [`${API_ROUTES.TEMPLATES}`]: {
      get: { summary: 'List Kankotri templates', responses: { '200': { description: 'Template records' } } },
      patch: { summary: 'Apply template upserts and deletions', responses: { '204': { description: 'Changes saved' }, '400': { description: 'Invalid template payload' } } },
    },
    [`${API_ROUTES.FONTS}`]: {
      get: { summary: 'List fonts', responses: { '200': { description: 'Font records' } } },
      post: {
        summary: 'Upload a font file and register its metadata',
        requestBody: {
          required: true,
          content: { 'multipart/form-data': { schema: { type: 'object' } } },
        },
        responses: { '201': { description: 'Font created' }, '400': { description: 'Invalid font upload' } },
      },
    },
    [`${API_ROUTES.FONT_BY_ID}`]: {
      patch: {
        summary: 'Update font metadata or activation status',
        responses: { '200': { description: 'Font updated' } },
      },
      delete: { summary: 'Delete a font and its uploaded file', responses: { '204': { description: 'Font deleted' } } },
    },
    [`${API_ROUTES.FONT_FILE}`]: {
      get: { summary: 'Download an uploaded font file', responses: { '200': { description: 'Font file' } } },
    },
    [`${API_ROUTES.CONTENTS}`]: {
      get: { summary: 'List Gujarati content snippets', responses: { '200': { description: 'Content records' } } },
      post: { summary: 'Create a Gujarati content snippet', responses: { '201': { description: 'Content created' } } },
    },
    [`${API_ROUTES.CONTENT_BY_ID}`]: {
      patch: { summary: 'Update a Gujarati content snippet', responses: { '200': { description: 'Content updated' } } },
      delete: { summary: 'Delete a Gujarati content snippet', responses: { '204': { description: 'Content deleted' } } },
    },
    [`${API_ROUTES.ASSETS}`]: {
      get: { summary: 'List design assets', responses: { '200': { description: 'Asset records' } } },
      post: {
        summary: 'Upload an SVG, PNG, WEBP, JPG, or JPEG design asset',
        requestBody: {
          required: true,
          content: { 'multipart/form-data': { schema: { type: 'object' } } },
        },
        responses: { '201': { description: 'Asset created' }, '400': { description: 'Invalid asset upload' } },
      },
      delete: { summary: 'Delete multiple design assets', responses: { '204': { description: 'Assets deleted' } } },
    },
    [`${API_ROUTES.ASSET_BY_ID}`]: {
      patch: { summary: 'Update asset metadata', responses: { '200': { description: 'Asset updated' } } },
      delete: { summary: 'Delete a design asset', responses: { '204': { description: 'Asset deleted' } } },
    },
    [`${API_ROUTES.ASSET_FILE}`]: {
      get: { summary: 'Preview or download the asset file', responses: { '200': { description: 'Asset file' } } },
      put: {
        summary: 'Replace the asset file',
        requestBody: {
          required: true,
          content: { 'multipart/form-data': { schema: { type: 'object' } } },
        },
        responses: { '200': { description: 'Asset file replaced' } },
      },
    },
    [`${API_ROUTES.WEDDING_EVENTS}`]: {
      get: { summary: 'List wedding event presets', responses: { '200': { description: 'Wedding events' } } },
      post: { summary: 'Create a wedding event preset', responses: { '201': { description: 'Wedding event created' } } },
    },
    [`${API_ROUTES.WEDDING_EVENT_BY_ID}`]: {
      patch: { summary: 'Update a wedding event preset', responses: { '200': { description: 'Wedding event updated' } } },
      delete: { summary: 'Delete a wedding event preset', responses: { '204': { description: 'Wedding event deleted' } } },
    },
    [`${API_ROUTES.CATEGORIES}`]: {
      get: { summary: 'List template categories', responses: { '200': { description: 'Template categories' } } },
      post: { summary: 'Create a template category', responses: { '201': { description: 'Category created' } } },
    },
    [`${API_ROUTES.CATEGORY_BY_ID}`]: {
      patch: { summary: 'Update a template category', responses: { '200': { description: 'Category updated' } } },
      delete: { summary: 'Delete a template category', responses: { '204': { description: 'Category deleted' }, '409': { description: 'Category has assigned templates' } } },
    },
    [`${API_ROUTES.SETTINGS}`]: {
      get: { summary: 'Get studio settings', responses: { '200': { description: 'Studio settings' } } },
      patch: { summary: 'Update studio settings', responses: { '200': { description: 'Updated studio settings' }, '400': { description: 'Invalid settings' } } },
    },
  },
};

export function createApiRoutes(
  studioRoutes: ExpressRouter,
  fontRoutes: ExpressRouter,
  contentRoutes?: ExpressRouter,
  assetRoutes?: ExpressRouter,
  weddingEventRoutes?: ExpressRouter,
  categoryRoutes?: ExpressRouter,
  settingsRoutes?: ExpressRouter,
  templateRoutes?: ExpressRouter
): Router {
  const router = Router();
  router.use(API_VERSION, studioRoutes);
  router.use(API_VERSION, fontRoutes);
  if (contentRoutes) router.use(API_VERSION, contentRoutes);
  if (assetRoutes) router.use(API_VERSION, assetRoutes);
  if (weddingEventRoutes) router.use(API_VERSION, weddingEventRoutes);
  if (categoryRoutes) router.use(API_VERSION, categoryRoutes);
  if (settingsRoutes) router.use(API_VERSION, settingsRoutes);
  if (templateRoutes) router.use(API_VERSION, templateRoutes);
  router.use(LEGACY_API_PREFIX, studioRoutes);
  router.use(LEGACY_API_PREFIX, fontRoutes);
  if (contentRoutes) router.use(LEGACY_API_PREFIX, contentRoutes);
  if (assetRoutes) router.use(LEGACY_API_PREFIX, assetRoutes);
  if (weddingEventRoutes) router.use(LEGACY_API_PREFIX, weddingEventRoutes);
  if (categoryRoutes) router.use(LEGACY_API_PREFIX, categoryRoutes);
  if (settingsRoutes) router.use(LEGACY_API_PREFIX, settingsRoutes);
  if (templateRoutes) router.use(LEGACY_API_PREFIX, templateRoutes);
  router.get(`${API_VERSION}${API_ROUTES.OPENAPI}`, (_request, response) => response.json(openApiDocument));
  router.get(`${LEGACY_API_PREFIX}${API_ROUTES.OPENAPI}`, (_request, response) => response.json(openApiDocument));
  return router;
}
