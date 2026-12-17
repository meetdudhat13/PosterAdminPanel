import { z } from 'zod';

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  nameGu: z.string().trim().max(150).default(''),
  description: z.string().trim().max(2000).default(''),
  featured: z.boolean().default(false),
});

export const categoryUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    nameGu: z.string().trim().max(150).optional(),
    description: z.string().trim().max(2000).optional(),
    featured: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'Provide at least one category field to update.');

export const categoryIdParamsSchema = z.object({ id: z.string().uuid() });

export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type CategoryUpdate = z.infer<typeof categoryUpdateSchema>;
