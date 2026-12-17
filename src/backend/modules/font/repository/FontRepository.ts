import type { FontItem } from '../../../../types/index.ts';

export type FontFormat = FontItem['format'];

export interface NewFontRecord {
  id: string;
  name: string;
  cssFamily: string;
  languages: FontItem['languages'];
  format: FontFormat;
  sizeBytes: number;
  storageKey: string;
}

export interface FontFileRecord {
  storageKey: string;
  format: FontFormat;
}

export interface FontRepository {
  getAll(): Promise<FontItem[]>;
  create(font: NewFontRecord): Promise<FontItem>;
  update(id: string, changes: { name?: string; status?: FontItem['status'] }): Promise<FontItem>;
  delete(id: string): Promise<string | null>;
  getFile(id: string): Promise<FontFileRecord>;
  migrateLegacyFonts(): Promise<void>;
}
