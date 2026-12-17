import { z } from 'zod';

export const canvasElementSchema = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    type: z.enum([
      'text',
      'image',
      'shape',
      'divider',
      'qr',
      'illustration',
      'event-list',
      'photo-frame',
      'location',
    ]),
    x: z.number(),
    y: z.number(),
    width: z.number().positive(),
    height: z.number().positive(),
    rotation: z.number(),
    opacity: z.number().min(0).max(1),
    visible: z.boolean(),
    locked: z.boolean(),
  })
  .passthrough();

const templatePageSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  backgroundColor: z.string().min(1),
  backgroundPattern: z.enum(['none', 'silk', 'parchment', 'mandala-watermark']).optional(),
  backgroundImageUrl: z.string().min(1).optional(),
  elements: z.array(canvasElementSchema),
});

export const templateRecordSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(150),
  category: z.string(),
  style: z.enum(['Traditional', 'Royal Heritage', 'Minimalist', 'Floral', 'Modern Gujarati']),
  language: z.enum(['Gujarati', 'Gujarati + English', 'English']),
  status: z.enum(['Draft', 'Published', 'Archived']),
  tier: z.enum(['Free', 'Premium']),
  updatedAt: z.string(),
  createdAt: z.string(),
  usageCount: z.number().int().nonnegative(),
  author: z.string(),
  sourceType: z.enum(['Scratch', 'PDF Import']),
  pages: z.array(templatePageSchema).min(1),
  tags: z.array(z.string().max(80)),
});

export const templateChangesBodySchema = z
  .object({
    upsert: z.array(templateRecordSchema),
    deleteIds: z.array(z.string().min(1)),
  })
  .superRefine(({ upsert }, context) => {
    const ids = new Set<string>();
    upsert.forEach((template, index) => {
      if (ids.has(template.id)) {
        context.addIssue({
          code: 'custom',
          path: ['upsert', index, 'id'],
          message: 'Duplicate template id in resource payload.',
        });
      }
      ids.add(template.id);
    });
  });
