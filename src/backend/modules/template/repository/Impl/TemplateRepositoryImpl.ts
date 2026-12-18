import { createHash } from 'node:crypto';
import type { Pool, PoolClient, QueryResultRow } from 'pg';
import type { CanvasElement, KankotriTemplate, TemplatePage } from '../../../../../types/index.ts';
import { canvasElementSchema } from '../../dto/template.dto.ts';
import type { TemplateRepository } from '../TemplateRepository.ts';
import { logger } from '../../../../config/logger.config.ts';

interface TemplateRow extends QueryResultRow {
  id: string;
  legacy_id: string;
  category: string;
  name: string;
  language_code: string;
  status: string;
  is_premium: boolean;
  template_metadata: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

interface PageRow extends QueryResultRow {
  id: string;
  template_id: string;
  legacy_id: string;
  page_number: number;
  name: string | null;
  width: number;
  height: number;
  background_config: Record<string, unknown>;
}

interface ElementRow extends QueryResultRow {
  id: string;
  page_id: string;
  legacy_id: string;
  element_type: string;
  name: string | null;
  z_index: number;
  is_visible: boolean;
  is_locked: boolean;
  element_config: Record<string, unknown>;
}

interface TagRow extends QueryResultRow {
  template_id: string;

  name: string;
}

const TEMPLATE_WRITE_LOCK = 'template-module-write-v1';

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100) || 'template';
}

function uniqueSlug(name: string, id: string, maxLength: number): string {
  const suffix = createHash('sha256').update(id).digest('hex').slice(0, 10);
  const prefix = slugify(name).slice(0, maxLength - suffix.length - 1);
  return `${prefix}-${suffix}`;
}

function languageCode(language: KankotriTemplate['language']): string {
  if (language === 'English') return 'en';
  return language === 'Gujarati + English' ? 'gu-en' : 'gu';
}

function mapElementType(type: CanvasElement['type']): string {
  if (type === 'text') return 'TEXT';
  if (type === 'image' || type === 'photo-frame') return 'IMAGE';
  if (type === 'shape') return 'SHAPE';
  if (type === 'qr') return 'QR_CODE';
  if (type === 'illustration') return 'SVG';
  return 'DECORATION';
}

function orientation(width: number, height: number): string {
  if (width === height) return 'SQUARE';
  return width > height ? 'LANDSCAPE' : 'PORTRAIT';
}

function templateStyle(value: unknown): KankotriTemplate['style'] {
  return (
    [
      'Traditional',
      'Royal Heritage',
      'Minimalist',
      'Floral',
      'Modern Gujarati',
    ] as const
  ).find((style) => style === value) ?? 'Traditional';
}

function canvasElementType(value: unknown, databaseType: string): CanvasElement['type'] {
  switch (value) {
    case 'text':
    case 'image':
    case 'shape':
    case 'divider':
    case 'qr':
    case 'illustration':
    case 'event-list':
    case 'photo-frame':
    case 'location':
      return value;
  }
  switch (databaseType) {
    case 'TEXT':
      return 'text';
    case 'IMAGE':
      return 'image';
    case 'SHAPE':
      return 'shape';
    case 'QR_CODE':
      return 'qr';
    case 'SVG':
      return 'illustration';
    default:
      return 'divider';
  }
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function readNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function firstNumber(...values: unknown[]): number | undefined {
  for (const value of values) {
    const number = readNumber(value);
    if (number !== undefined) return number;
  }
  return undefined;
}

function toCanvasElement(row: ElementRow, page: PageRow): CanvasElement {
  const config = row.element_config;
  const position = asRecord(config.position);
  const geometry = asRecord(config.geometry);
  const size = asRecord(config.size);
  const dimensions = asRecord(config.dimensions);
  const x = firstNumber(config.x, position?.x, position?.left, geometry?.x);
  const y = firstNumber(config.y, position?.y, position?.top, geometry?.y);
  const width = firstNumber(config.width, size?.width, dimensions?.width, geometry?.width);
  const height = firstNumber(config.height, size?.height, dimensions?.height, geometry?.height);
  const missingGeometry = [
    x === undefined ? 'x' : null,
    y === undefined ? 'y' : null,
    width === undefined || width <= 0 ? 'width' : null,
    height === undefined || height <= 0 ? 'height' : null,
  ].filter((field): field is string => field !== null);
  if (missingGeometry.length > 0) {
    logger.warn(
      { elementId: row.legacy_id, missingFields: missingGeometry },
      'Template element has incomplete geometry; using a visible fallback layout'
    );
  }

  const result = canvasElementSchema.safeParse({
    ...config,
    id: row.legacy_id,
    name:
      typeof config.name === 'string'
        ? config.name
        : row.name ?? 'Element',
    type: canvasElementType(config.type, row.element_type),
    x: x ?? 0,
    y: y ?? 0,
    width: width !== undefined && width > 0 ? width : Math.min(page.width, 120),
    height: height !== undefined && height > 0 ? height : Math.min(page.height, 40),
    rotation: firstNumber(config.rotation) ?? 0,
    opacity: firstNumber(config.opacity) ?? 1,
    visible: row.is_visible,
    locked: row.is_locked,
  });
  if (result.success) return result.data;

  const validationErrors = result.error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
  logger.warn(
    { elementId: row.legacy_id, validationErrors },
    'Template element contains invalid optional configuration; returning its normalized layout'
  );
  return canvasElementSchema.parse({
    id: row.legacy_id,
    name: typeof config.name === 'string' ? config.name : row.name ?? 'Element',
    type: canvasElementType(config.type, row.element_type),
    x: x ?? 0,
    y: y ?? 0,
    width: width !== undefined && width > 0 ? width : Math.min(page.width, 120),
    height: height !== undefined && height > 0 ? height : Math.min(page.height, 40),
    rotation: firstNumber(config.rotation) ?? 0,
    opacity: Math.min(1, Math.max(0, firstNumber(config.opacity) ?? 1)),
    visible: row.is_visible,
    locked: row.is_locked,
  });
}

function toTemplate(row: TemplateRow, pages: TemplatePage[], tags: string[]): KankotriTemplate {
  const metadata = row.template_metadata;
  const language =
    metadata.language === 'Gujarati + English' || row.language_code === 'gu-en'
      ? 'Gujarati + English'
      : metadata.language === 'English' || row.language_code === 'en'
        ? 'English'
        : 'Gujarati';

  return {
    id: row.legacy_id,
    name: row.name,
    category: typeof metadata.categoryName === 'string' ? metadata.categoryName : row.category,
    style: templateStyle(metadata.style),
    language,
    status: row.status === 'PUBLISHED' ? 'Published' : row.status === 'ARCHIVED' ? 'Archived' : 'Draft',
    tier: row.is_premium ? 'Premium' : 'Free',
    updatedAt:
      typeof metadata.updatedAt === 'string' ? metadata.updatedAt : row.updated_at.toISOString(),
    createdAt:
      typeof metadata.createdAt === 'string'
        ? metadata.createdAt
        : row.created_at.toISOString().slice(0, 10),
    usageCount: typeof metadata.usageCount === 'number' ? metadata.usageCount : 0,
    author: typeof metadata.author === 'string' ? metadata.author : '',
    sourceType: metadata.sourceType === 'PDF Import' ? 'PDF Import' : 'Scratch',
    pages,
    tags,
  };
}

export class TemplateRepositoryImpl implements TemplateRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async getAll(): Promise<KankotriTemplate[]> {
    const templates = await this.pool.query<TemplateRow>(
      `SELECT t.id, COALESCE(t.legacy_id, t.id::text) AS legacy_id, c.name AS category, t.name, t.language_code, t.status,
              t.is_premium, t.template_metadata, t.created_at, t.updated_at
       FROM templates t
       JOIN template_categories c ON c.id = t.category_id
       ORDER BY t.updated_at DESC`
    );
    if (templates.rows.length === 0) return [];

    const templateIds = templates.rows.map((row) => row.id);
    const [pageResult, tagResult] = await Promise.all([
      this.pool.query<PageRow>(
        `SELECT id, template_id, COALESCE(legacy_id, id::text) AS legacy_id,
                page_number, name, width, height, background_config
         FROM template_pages WHERE template_id = ANY($1::uuid[]) ORDER BY page_number`,
        [templateIds]
      ),
      this.pool.query<TagRow>(
        `SELECT m.template_id, tag.name
         FROM template_tag_mappings m
         JOIN template_tags tag ON tag.id = m.tag_id
         WHERE m.template_id = ANY($1::uuid[]) ORDER BY tag.name`,
        [templateIds]
      ),
    ]);

    const pagesById = new Map(pageResult.rows.map((page) => [page.id, page]));
    const pageIds = pageResult.rows.map((page) => page.id);
    const elementResult = pageIds.length > 0
      ? await this.pool.query<ElementRow>(
          `SELECT id, page_id, COALESCE(legacy_id, id::text) AS legacy_id,
                  element_type, name, z_index, is_visible, is_locked, element_config
           FROM template_elements WHERE page_id = ANY($1::uuid[]) ORDER BY z_index`,
          [pageIds]
        )
      : { rows: [] as ElementRow[] };
    const elementsByPage = new Map<string, CanvasElement[]>();
    for (const row of elementResult.rows) {
      const page = pagesById.get(row.page_id);
      if (!page) {
        throw new Error(`Page "${row.page_id}" was not loaded for template element "${row.legacy_id}".`);
      }
      elementsByPage.set(row.page_id, [
        ...(elementsByPage.get(row.page_id) ?? []),
        toCanvasElement(row, page),
      ]);
    }

    const pagesByTemplate = new Map<string, TemplatePage[]>();
    for (const row of pageResult.rows) {
      const background = row.background_config;
      const page: TemplatePage = {
        id: row.legacy_id,
        name:
          typeof background.originalName === 'string'
            ? background.originalName
            : row.name ?? `Page ${row.page_number}`,
        width: row.width,
        height: row.height,
        backgroundColor: typeof background.backgroundColor === 'string' ? background.backgroundColor : '#FFFFFF',
        ...(typeof background.backgroundImageUrl === 'string'
          ? { backgroundImageUrl: background.backgroundImageUrl }
          : {}),
        backgroundPattern:
          background.backgroundPattern === 'silk' ||
          background.backgroundPattern === 'parchment' ||
          background.backgroundPattern === 'mandala-watermark'
            ? background.backgroundPattern
            : 'none',
        elements: elementsByPage.get(row.id) ?? [],
      };
      pagesByTemplate.set(row.template_id, [...(pagesByTemplate.get(row.template_id) ?? []), page]);
    }

    const tagsByTemplate = new Map<string, string[]>();
    for (const row of tagResult.rows) {
      tagsByTemplate.set(row.template_id, [...(tagsByTemplate.get(row.template_id) ?? []), row.name]);
    }

    return templates.rows.map((row) =>
      toTemplate(row, pagesByTemplate.get(row.id) ?? [], tagsByTemplate.get(row.id) ?? [])
    );
  }

  async applyChanges(upsert: KankotriTemplate[], deleteIds: string[]): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [TEMPLATE_WRITE_LOCK]);
      if (deleteIds.length > 0) {
        await client.query('DELETE FROM templates WHERE legacy_id = ANY($1::text[])', [deleteIds]);
      }
      for (const template of upsert) await this.persistTemplate(client, template);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async persistTemplate(
    client: PoolClient,
    template: KankotriTemplate,
    createVersion = true
  ): Promise<void> {
    if (!template.pages.length) throw new Error(`Template "${template.id}" must contain at least one page.`);
    const categoryId = await this.ensureCategory(client, template.category || 'Uncategorized');
    const firstPage = template.pages[0];
    const metadata = {
      categoryName: template.category,
      style: template.style,
      language: template.language,
      usageCount: template.usageCount,
      author: template.author,
      sourceType: template.sourceType,
      createdAt: template.createdAt,
      updatedAt: template.updatedAt,
    };
    const saved = await client.query<{ id: string }>(
      `INSERT INTO templates (
         category_id, name, slug, language_code, orientation, page_count, width, height,
         is_premium, status, template_metadata, legacy_id
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12)
       ON CONFLICT (legacy_id) DO UPDATE SET
         category_id = EXCLUDED.category_id,
         name = EXCLUDED.name,
         slug = EXCLUDED.slug,
         language_code = EXCLUDED.language_code,
         orientation = EXCLUDED.orientation,
         page_count = EXCLUDED.page_count,
         width = EXCLUDED.width,
         height = EXCLUDED.height,
         is_premium = EXCLUDED.is_premium,
         status = EXCLUDED.status,
         template_metadata = EXCLUDED.template_metadata,
         updated_at = CURRENT_TIMESTAMP
       RETURNING id`,
      [
        categoryId,
        template.name.slice(0, 150),
        uniqueSlug(template.name, template.id, 180),
        languageCode(template.language),
        orientation(firstPage.width, firstPage.height),
        template.pages.length,
        firstPage.width,
        firstPage.height,
        template.tier === 'Premium',
        template.status.toUpperCase(),
        JSON.stringify(metadata),
        template.id,
      ]
    );
    const templateId = saved.rows[0].id;

    await client.query('DELETE FROM template_pages WHERE template_id = $1', [templateId]);
    for (const [pageIndex, page] of template.pages.entries()) {
      const pageResult = await client.query<{ id: string }>(
        `INSERT INTO template_pages (
           template_id, page_number, name, width, height, background_config, legacy_id
         ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
         RETURNING id`,
        [
          templateId,
          pageIndex + 1,
          page.name.slice(0, 100),
          page.width,
          page.height,
          JSON.stringify({
            backgroundColor: page.backgroundColor,
            backgroundPattern: page.backgroundPattern ?? 'none',
            ...(page.backgroundImageUrl ? { backgroundImageUrl: page.backgroundImageUrl } : {}),
            originalName: page.name,
          }),
          page.id,
        ]
      );
      for (const [elementIndex, element] of page.elements.entries()) {
        await client.query(
          `INSERT INTO template_elements (
             page_id, element_type, name, element_config, z_index,
             is_visible, is_locked, legacy_id
           ) VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8)`,
          [
            pageResult.rows[0].id,
            mapElementType(element.type),
            element.name.slice(0, 100),
            JSON.stringify(element),
            elementIndex,
            element.visible,
            element.locked,
            element.id,
          ]
        );
      }
    }

    await client.query('DELETE FROM template_tag_mappings WHERE template_id = $1', [templateId]);
    for (const tagName of [...new Set(template.tags)]) {
      const tagId = await this.ensureTag(client, tagName);
      await client.query(
        'INSERT INTO template_tag_mappings (template_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [templateId, tagId]
      );
    }

    if (createVersion) {
      await client.query(
        `INSERT INTO template_versions (template_id, version_number, snapshot_data, change_summary)
         SELECT $1, COALESCE(MAX(version_number), 0) + 1, $2::jsonb, 'Template saved'
         FROM template_versions WHERE template_id = $1`,
        [templateId, JSON.stringify(template)]
      );
    }
  }

  private async ensureCategory(client: PoolClient, name: string): Promise<string> {
    const normalizedName = name.trim().slice(0, 100) || 'Uncategorized';
    const existing = await client.query<{ id: string }>(
      'SELECT id FROM template_categories WHERE lower(name) = lower($1) ORDER BY display_order LIMIT 1',
      [normalizedName]
    );
    if (existing.rows[0]) return existing.rows[0].id;

    const slug = await client.query<{ id: string }>(
      `INSERT INTO template_categories (name, slug)
       VALUES ($1, $2)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [normalizedName, slugify(normalizedName).slice(0, 120)]
    );
    if (slug.rows[0]) return slug.rows[0].id;

    const fallback = await client.query<{ id: string }>(
      `INSERT INTO template_categories (name, slug)
       VALUES ($1, $2)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [normalizedName, uniqueSlug(normalizedName, normalizedName, 120)]
    );
    return fallback.rows[0].id;
  }

  private async ensureTag(client: PoolClient, name: string): Promise<string> {
    const normalizedName = name.trim().slice(0, 80);
    const existing = await client.query<{ id: string }>(
      'SELECT id FROM template_tags WHERE lower(name) = lower($1) LIMIT 1',
      [normalizedName]
    );
    if (existing.rows[0]) return existing.rows[0].id;

    const slug = await client.query<{ id: string }>(
      `INSERT INTO template_tags (name, slug)
       VALUES ($1, $2)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [normalizedName, slugify(normalizedName).slice(0, 100)]
    );
    if (slug.rows[0]) return slug.rows[0].id;

    const fallback = await client.query<{ id: string }>(
      `INSERT INTO template_tags (name, slug)
       VALUES ($1, $2)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [normalizedName, uniqueSlug(normalizedName, normalizedName, 100)]
    );
    return fallback.rows[0].id;
  }
}

export { TemplateRepositoryImpl as PostgresTemplateRepository };
