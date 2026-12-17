import { z } from 'zod';

export const artworkKeySchema = z.enum([
  'ganesh-traditional',
  'ganesh-minimal',
  'border-mandala',
  'border-arch',
  'floral-toran',
  'floral-corner',
  'kalash-motif',
  'mandap-illustration',
  'swastik-om',
  'divider-ornate',
  'couple-silhouette',
]);

export const weddingEventInputSchema = z.object({
  nameGu: z.string().trim().min(1).max(150),
  nameEn: z.string().trim().min(1).max(150),
  defaultTime: z.string().trim().max(80).default(''),
  description: z.string().trim().max(2000).default(''),
  iconKey: artworkKeySchema.default('kalash-motif'),
  isActive: z.boolean().default(true),
});

export const weddingEventUpdateSchema = z
  .object({
    nameGu: z.string().trim().min(1).max(150).optional(),
    nameEn: z.string().trim().min(1).max(150).optional(),
    defaultTime: z.string().trim().max(80).optional(),
    description: z.string().trim().max(2000).optional(),
    iconKey: artworkKeySchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'Provide at least one event field to update.');

export const weddingEventIdParamsSchema = z.object({ id: z.string().uuid() });

export type WeddingEventInput = z.infer<typeof weddingEventInputSchema>;
export type WeddingEventUpdate = z.infer<typeof weddingEventUpdateSchema>;
