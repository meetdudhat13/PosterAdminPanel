import { z } from 'zod';

export const settingsSchema = z.object({
  studioName: z.string().trim().min(1).max(150),
  defaultPageWidth: z.number().int().min(1).max(10000),
  defaultPageHeight: z.number().int().min(1).max(10000),
  exportDpi: z.enum(['300', '600']),
  ocrEngine: z.enum(['Gujarati Hybrid OCR v2', 'High-Accuracy Vision OCR']),
  androidReleaseChannel: z.enum(['Production', 'Beta Staging']),
  autoSaveDrafts: z.boolean(),
});

export const settingsUpdateSchema = settingsSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'Provide at least one setting to update.'
);

export type AppSettings = z.infer<typeof settingsSchema>;
export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;

export interface SettingsRecord extends AppSettings {
  id: 'default';
}
