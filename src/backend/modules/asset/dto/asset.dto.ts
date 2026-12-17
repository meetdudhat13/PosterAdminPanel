import { z } from 'zod';

export const assetCategorySchema = z.enum([
  'Backgrounds',
  'Borders',
  'Ganesh Illustrations',
  'Religious Symbols',
  'Floral Decorations',
  'Mandap Illustrations',
  'Patterns',
  'Photo Frames',
  'Stickers',
  'Icons',
]);

export const assetFileTypeSchema = z.enum(['SVG', 'PNG', 'WEBP', 'JPEG']);

export const assetInputSchema = z.object({
  name: z.string().trim().min(1).max(150),
  category: assetCategorySchema,
  style: z.string().trim().min(1).max(60).default('Traditional'),
  colorTag: z.string().trim().min(1).max(40).default('Burgundy'),
  artworkKey: z.string().trim().max(80).optional(),
  previewBg: z.string().trim().max(30).default('#FFFDF7'),
  previewAccent: z.string().trim().max(30).default('#862C43'),
  tags: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
});

export const assetUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(150).optional(),
    category: assetCategorySchema.optional(),
    style: z.string().trim().min(1).max(60).optional(),
    colorTag: z.string().trim().min(1).max(40).optional(),
    artworkKey: z.string().trim().max(80).nullable().optional(),
    previewBg: z.string().trim().max(30).optional(),
    previewAccent: z.string().trim().max(30).optional(),
    tags: z.array(z.string().trim().min(1).max(50)).max(30).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'Provide at least one asset field to update.');

export const assetIdParamsSchema = z.object({ id: z.string().uuid() });

export type AssetInput = z.infer<typeof assetInputSchema>;
export type AssetUpdate = z.infer<typeof assetUpdateSchema>;
export type AssetCategory = z.infer<typeof assetCategorySchema>;
export type AssetFileType = z.infer<typeof assetFileTypeSchema>;
