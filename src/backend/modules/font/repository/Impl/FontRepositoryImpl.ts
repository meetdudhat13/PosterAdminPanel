import type { Pool, PoolClient, QueryResultRow } from 'pg';
import type { FontItem } from '../../../../../types/index.ts';
import type { FontFileRecord, FontFormat, FontRepository, NewFontRecord } from '../FontRepository.ts';
import type { FontUploadRecord } from '../../dto/font.types.ts';
import { AppError } from '../../../../common/errors/AppError.ts';

interface FontRow extends QueryResultRow {
  api_id: string;
  name: string;
  family: string;
  language_code: string;
  font_weight: number;
  format: FontFormat;
  storage_key: string | null;
  is_active: boolean;
  font_metadata: Record<string, unknown>;
  templates_using: string | number;
}

interface FontFileRow extends QueryResultRow {
  storage_key: string | null;
  format: FontFormat;
}

const LEGACY_MIGRATION_KEY = 'studio-records-to-font-table-v1';

function isFontFormat(value: unknown): value is FontFormat {
  return value === 'TTF' || value === 'OTF' || value === 'WOFF' || value === 'WOFF2';
}

function legacyLanguages(value: unknown): FontItem['languages'] {
  if (!Array.isArray(value)) return ['Gujarati'];
  const languages = value.filter(
    (language): language is 'Gujarati' | 'English' =>
      language === 'Gujarati' || language === 'English'
  );
  return languages.length > 0 ? [...new Set(languages)] : ['Gujarati'];
}

function languagesToCode(languages: FontItem['languages']): string {
  if (languages.includes('Gujarati') && languages.includes('English')) return 'gu-en';
  return languages.includes('English') ? 'en' : 'gu';
}

function codeToLanguages(languageCode: string): FontItem['languages'] {
  if (languageCode.includes('gu') && languageCode.includes('en')) return ['Gujarati', 'English'];
  return languageCode.startsWith('en') ? ['English'] : ['Gujarati'];
}

function cssFamily(id: string, metadata: Record<string, unknown>): string {
  if (
    typeof metadata.cssFamily === 'string' &&
    /^StudioFont_[a-zA-Z0-9_]+$/.test(metadata.cssFamily)
  ) {
    return metadata.cssFamily;
  }
  return `StudioFont_${id.replace(/[^a-zA-Z0-9_]/g, '_')}`;
}

function fileSizeLabel(bytes: number, metadata: Record<string, unknown>): string {
  if (typeof metadata.fileSize === 'string') return metadata.fileSize;
  if (bytes <= 0) return 'Font file unavailable';
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function toFontItem(row: FontRow): FontItem {
  const metadata = row.font_metadata;
  const sizeBytes = typeof metadata.sizeBytes === 'number' ? metadata.sizeBytes : 0;
  const family = cssFamily(row.api_id, metadata);
  const weights = Array.isArray(metadata.weights)
    ? metadata.weights.filter((weight): weight is string => typeof weight === 'string')
    : [String(row.font_weight)];

  return {
    id: row.api_id,
    name: row.name,
    familyCss:
      typeof metadata.familyCss === 'string' ? metadata.familyCss : `"${family}", sans-serif`,
    languages: Array.isArray(metadata.languages)
      ? legacyLanguages(metadata.languages)
      : codeToLanguages(row.language_code),
    format: row.format,
    fileSize: fileSizeLabel(sizeBytes, metadata),
    weights,
    status: row.is_active ? 'Active' : 'Disabled',
    templatesUsing: Number(row.templates_using),
    ...(metadata.isSystem === true ? { isSystem: true } : {}),
    ...(row.storage_key ? { fileUrl: `/fonts/${encodeURIComponent(row.api_id)}/file`, cssFamily: family } : {}),
  };
}

function inferLegacyFamily(item: FontUploadRecord): string {
  const css = item.familyCss.split(',')[0]?.replace(/["']/g, '').trim();
  return css || item.name;
}

function parseLegacyFont(value: unknown): FontUploadRecord | undefined {
  if (typeof value !== 'object' || value === null || !('id' in value) || !('name' in value)) {
    return undefined;
  }
  const record = value as Record<string, unknown>;
  if (typeof record.id !== 'string' || typeof record.name !== 'string') return undefined;
  return {
    id: record.id,
    name: record.name,
    familyCss: typeof record.familyCss === 'string' ? record.familyCss : `"${record.name}", sans-serif`,
    languages: legacyLanguages(record.languages),
    format: isFontFormat(record.format) ? record.format : 'TTF',
    fileSize: typeof record.fileSize === 'string' ? record.fileSize : 'Font file unavailable',
    weights: Array.isArray(record.weights)
      ? record.weights.filter((weight): weight is string => typeof weight === 'string')
      : ['400'],
    status: record.status === 'Disabled' ? 'Disabled' : 'Active',
    templatesUsing: typeof record.templatesUsing === 'number' ? record.templatesUsing : 0,
    isSystem: record.isSystem === true,
  };
}

export class FontRepositoryImpl implements FontRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async getAll(): Promise<FontItem[]> {
    const result = await this.pool.query<FontRow>(
      `SELECT COALESCE(f.legacy_id, f.id::text) AS api_id, f.name, f.family,
              f.language_code, f.font_weight, f.format, f.storage_key, f.is_active,
              f.font_metadata,
              (SELECT COUNT(DISTINCT page.template_id)
               FROM template_pages page
               JOIN template_elements element ON element.page_id = page.id
               WHERE lower(element.element_config->>'fontFamily') IN (
                 lower(f.family), lower(f.font_metadata->>'cssFamily')
               )
              ) AS templates_using
       FROM fonts f
       ORDER BY f.created_at DESC`
    );
    return result.rows.map(toFontItem);
  }

  async create(font: NewFontRecord): Promise<FontItem> {
    const metadata = {
      languages: font.languages,
      sizeBytes: font.sizeBytes,
      weights: ['400'],
      templatesUsing: 0,
      cssFamily: font.cssFamily,
      familyCss: `"${font.cssFamily}", sans-serif`,
      isSystem: false,
    };
    const result = await this.pool.query<FontRow>(
      `INSERT INTO fonts (
         id, name, family, language_code, font_weight, font_style,
         storage_key, format, is_active, legacy_id, font_metadata
       ) VALUES ($1::uuid, $2, $3, $4, 400, 'NORMAL', $5, $6, TRUE, $1::text, $7::jsonb)
       RETURNING id::text AS api_id, name, family, language_code, font_weight,
                 format, storage_key, is_active, font_metadata, 0 AS templates_using`,
      [
        font.id,
        font.name,
        font.name,
        languagesToCode(font.languages),
        font.storageKey,
        font.format,
        JSON.stringify(metadata),
      ]
    );
    return toFontItem(result.rows[0]);
  }

  async update(id: string, changes: { name?: string; status?: FontItem['status'] }): Promise<FontItem> {
    const result = await this.pool.query<FontRow>(
      `UPDATE fonts
       SET name = COALESCE($2, name),
           family = COALESCE($2, family),
           is_active = COALESCE($3, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE legacy_id = $1 OR id::text = $1
       RETURNING COALESCE(legacy_id, id::text) AS api_id, name, family, language_code,
                 font_weight, format, storage_key, is_active, font_metadata,
                 (SELECT COUNT(DISTINCT page.template_id)
                  FROM template_pages page
                  JOIN template_elements element ON element.page_id = page.id
                  WHERE lower(element.element_config->>'fontFamily') IN (
                    lower(fonts.family), lower(fonts.font_metadata->>'cssFamily')
                  )
                 ) AS templates_using`,
      [id, changes.name ?? null, changes.status === undefined ? null : changes.status === 'Active']
    );
    if (!result.rows[0]) throw new AppError(`Font "${id}" was not found.`, 404);
    return toFontItem(result.rows[0]);
  }

  async delete(id: string): Promise<string | null> {
    const result = await this.pool.query<{ storage_key: string | null }>(
      'DELETE FROM fonts WHERE legacy_id = $1 OR id::text = $1 RETURNING storage_key',
      [id]
    );
    if (!result.rows[0]) throw new AppError(`Font "${id}" was not found.`, 404);
    return result.rows[0].storage_key;
  }

  async getFile(id: string): Promise<FontFileRecord> {
    const result = await this.pool.query<FontFileRow>(
      'SELECT storage_key, format FROM fonts WHERE legacy_id = $1 OR id::text = $1',
      [id]
    );
    const row = result.rows[0];
    if (!row) throw new AppError(`Font "${id}" was not found.`, 404);
    if (!row.storage_key) throw new AppError('This legacy font has no uploaded file.', 404);
    return { storageKey: row.storage_key, format: row.format };
  }

  async migrateLegacyFonts(): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [LEGACY_MIGRATION_KEY]);
      const marker = await client.query(
        'SELECT migration_key FROM font_data_migrations WHERE migration_key = $1 FOR UPDATE',
        [LEGACY_MIGRATION_KEY]
      );
      if (marker.rowCount) {
        await client.query('COMMIT');
        return;
      }

      const legacy = await client.query<{ payload: unknown }>(
        "SELECT payload FROM studio_records WHERE resource = 'fonts' ORDER BY updated_at"
      );
      for (const row of legacy.rows) {
        const font = parseLegacyFont(row.payload);
        if (font) await this.insertLegacyFont(client, font);
      }
      await client.query('INSERT INTO font_data_migrations (migration_key) VALUES ($1)', [
        LEGACY_MIGRATION_KEY,
      ]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async insertLegacyFont(client: PoolClient, font: FontUploadRecord): Promise<void> {
    const family = inferLegacyFamily(font).slice(0, 100) || font.name.slice(0, 100);
    const metadata = {
      ...font,
      languages: font.languages,
      weights: font.weights,
      templatesUsing: font.templatesUsing,
      isSystem: font.isSystem ?? false,
      sizeBytes: 0,
    };
    await client.query(
      `INSERT INTO fonts (
         name, family, language_code, font_weight, font_style, storage_key,
         format, is_active, legacy_id, font_metadata
       ) VALUES ($1, $2, $3, $4, 'NORMAL', NULL, $5, $6, $7, $8::jsonb)
       ON CONFLICT (legacy_id) DO NOTHING`,
      [
        font.name.slice(0, 100),
        family,
        languagesToCode(font.languages),
        Number(font.weights[0]) || 400,
        font.format,
        font.status === 'Active',
        font.id,
        JSON.stringify(metadata),
      ]
    );
  }
}
