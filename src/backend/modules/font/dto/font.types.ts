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
