import { z } from 'zod';

export const RESOURCE_NAMES = [
  'templates',
  'extractionHistory',
  'extractedElements',
  'assets',
  'fonts',
  'contents',
  'events',
  'categories',
  'users',
  'activities',
  'settings',
] as const;

export const resourceNameSchema = z.enum(RESOURCE_NAMES);

export type ResourceName = (typeof RESOURCE_NAMES)[number];
export type StoredRecord = { id: string };

export const storedRecordsSchema = z.array(
  z.record(z.string(), z.unknown()).refine(
    (record): record is StoredRecord => typeof record.id === 'string' && record.id.length > 0,
    'Every record must have a non-empty string id'
  )
);

export const resourceChangesSchema = z.object({
  upsert: storedRecordsSchema,
  deleteIds: z.array(z.string().min(1)),
});

export interface StudioSnapshot {
  templates: StoredRecord[];
  extractionHistory: StoredRecord[];
  extractedElements: StoredRecord[];
  assets: StoredRecord[];
  fonts: StoredRecord[];
  contents: StoredRecord[];
  events: StoredRecord[];
  categories: StoredRecord[];
  users: StoredRecord[];
  activities: StoredRecord[];
  settings: StoredRecord[];
}
