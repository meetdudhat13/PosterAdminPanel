import { z } from 'zod';
import type { FontItem } from '../../../../types/index.ts';

export type FontUploadRecord = FontItem;

export interface FontUploadInput {
  name: string;
  languages: FontItem['languages'];
}

export interface UploadedFont {
  originalName: string;
  buffer: Buffer;
  size: number;
}

export const fontUploadSchema = z.object({
  name: z.string().trim().min(1).max(100),
  languages: z.array(z.enum(['Gujarati', 'English'])).min(1).max(2),
});

export const updateFontSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    status: z.enum(['Active', 'Disabled']).optional(),
  })
  .refine((value) => value.name !== undefined || value.status !== undefined, {
    message: 'Provide a font name or status to update.',
  });
