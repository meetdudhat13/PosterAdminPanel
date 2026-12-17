import { z } from 'zod';

export const contentCategorySchema = z.enum([
  'Ganesh Vandana',
  'Wedding Invitation',
  'Family Invitation',
  'Wedding Blessings',
  'Tahuko',
  'Closing Messages',
  'Event Names',
  'Reception Messages',
]);

export const writingStyleSchema = z.enum(['Traditional', 'Poetic', 'Formal', 'Modern']);

export const contentInputSchema = z.object({
  title: z.string().trim().min(1).max(150),
  gujaratiText: z.string().trim().min(1).max(20_000),
  transliteration: z.string().trim().max(20_000).default(''),
  englishTranslation: z.string().trim().max(20_000).default(''),
  category: contentCategorySchema,
  writingStyle: writingStyleSchema,
  tags: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
});

export const contentUpdateSchema = contentInputSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'Provide at least one field to update.'
);

export const contentIdParamsSchema = z.object({ id: z.string().min(1) });

export type ContentInput = z.infer<typeof contentInputSchema>;
export type ContentUpdate = z.infer<typeof contentUpdateSchema>;
