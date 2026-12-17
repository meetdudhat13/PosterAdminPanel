import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient, QueryResultRow } from 'pg';
import type { GujaratiContentItem } from '../../../../../types/index.ts';
import { AppError } from '../../../../common/errors/AppError.ts';
import { contentInputSchema, type ContentInput, type ContentUpdate } from '../../dto/content.dto.ts';
import type { ContentRepository } from '../ContentRepository.ts';

interface ContentRow extends QueryResultRow {
  id: string;
  title: string;
  gujarati_text: string;
  transliteration: string;
  english_translation: string;
  category: GujaratiContentItem['category'];
  writing_style: GujaratiContentItem['writingStyle'];
  tags: string[];
  usage_count: number;
}

interface LegacyContentRow extends QueryResultRow {
  id: string;
  payload: unknown;
}

const LEGACY_MIGRATION_KEY = 'studio-records-to-gujarati-contents-v1';

function toContent(row: ContentRow): GujaratiContentItem {
  return {
    id: row.id,
    title: row.title,
    gujaratiText: row.gujarati_text,
    transliteration: row.transliteration,
    englishTranslation: row.english_translation,
    category: row.category,
    writingStyle: row.writing_style,
    tags: row.tags,
    usageCount: row.usage_count,
  };
}

export class ContentRepositoryImpl implements ContentRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async getAll(): Promise<GujaratiContentItem[]> {
    const result = await this.pool.query<ContentRow>(
      `SELECT id, title, gujarati_text, transliteration, english_translation,
              category, writing_style, tags, usage_count
       FROM gujarati_contents
       ORDER BY updated_at DESC`
    );
    return result.rows.map(toContent);
  }

  async create(input: ContentInput): Promise<GujaratiContentItem> {
    const content: GujaratiContentItem = { ...input, id: randomUUID(), usageCount: 0 };
    await this.pool.query(
      `INSERT INTO gujarati_contents (
         id, title, gujarati_text, transliteration, english_translation,
         category, writing_style, tags, usage_count
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        content.id,
        content.title,
        content.gujaratiText,
        content.transliteration,
        content.englishTranslation,
        content.category,
        content.writingStyle,
        content.tags,
        content.usageCount,
      ]
    );
    return content;
  }

  async update(id: string, changes: ContentUpdate): Promise<GujaratiContentItem> {
    const result = await this.pool.query<ContentRow>(
      `UPDATE gujarati_contents
       SET title = COALESCE($2, title),
           gujarati_text = COALESCE($3, gujarati_text),
           transliteration = COALESCE($4, transliteration),
           english_translation = COALESCE($5, english_translation),
           category = COALESCE($6, category),
           writing_style = COALESCE($7, writing_style),
           tags = COALESCE($8, tags),
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, title, gujarati_text, transliteration, english_translation,
                 category, writing_style, tags, usage_count`,
      [
        id,
        changes.title ?? null,
        changes.gujaratiText ?? null,
        changes.transliteration ?? null,
        changes.englishTranslation ?? null,
        changes.category ?? null,
        changes.writingStyle ?? null,
        changes.tags ?? null,
      ]
    );
    const row = result.rows[0];
    const content = row ? toContent(row) : undefined;
    if (!content) throw new AppError(`Content "${id}" was not found.`, 404);
    return content;
  }

  async delete(id: string): Promise<void> {
    const result = await this.pool.query(
      `DELETE FROM gujarati_contents WHERE id = $1`,
      [id]
    );
    if (!result.rowCount) throw new AppError(`Content "${id}" was not found.`, 404);
  }

  async migrateLegacyContents(): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [LEGACY_MIGRATION_KEY]);
      const marker = await client.query(
        'SELECT migration_key FROM gujarati_content_data_migrations WHERE migration_key = $1 FOR UPDATE',
        [LEGACY_MIGRATION_KEY]
      );
      if (marker.rowCount) {
        await client.query('COMMIT');
        return;
      }

      const legacy = await client.query<LegacyContentRow>(
        `SELECT id, payload
         FROM studio_records
         WHERE resource = 'contents'
         ORDER BY updated_at`
      );
      for (const row of legacy.rows) {
        const record =
          typeof row.payload === 'object' && row.payload !== null
            ? (row.payload as Record<string, unknown>)
            : {};
        const parsed = contentInputSchema.safeParse(record);
        if (!parsed.success) {
          const issues = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
          throw new AppError(`Cannot migrate Gujarati content "${row.id}": ${issues}`, 500);
        }
        const rawUsageCount = record.usageCount;
        const usageCount =
          typeof rawUsageCount === 'number' && Number.isSafeInteger(rawUsageCount) && rawUsageCount >= 0
            ? rawUsageCount
            : 0;
        await this.insertLegacyContent(client, row.id, parsed.data, usageCount);
      }

      await client.query(
        'INSERT INTO gujarati_content_data_migrations (migration_key) VALUES ($1)',
        [LEGACY_MIGRATION_KEY]
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async insertLegacyContent(
    client: PoolClient,
    id: string,
    content: ContentInput,
    usageCount: number
  ): Promise<void> {
    await client.query(
      `INSERT INTO gujarati_contents (
         id, title, gujarati_text, transliteration, english_translation,
         category, writing_style, tags, usage_count
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO NOTHING`,
      [
        id,
        content.title,
        content.gujaratiText,
        content.transliteration,
        content.englishTranslation,
        content.category,
        content.writingStyle,
        content.tags,
        usageCount,
      ]
    );
  }
}
