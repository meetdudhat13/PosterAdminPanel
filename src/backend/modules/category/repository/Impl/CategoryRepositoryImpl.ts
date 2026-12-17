import { randomUUID } from 'node:crypto';
import type { Pool, QueryResultRow } from 'pg';
import type { CategoryItem } from '../../../../../types/index.ts';
import { AppError } from '../../../../common/errors/AppError.ts';
import type { CategoryInput, CategoryUpdate } from '../../dto/category.dto.ts';
import type { CategoryRepository } from '../CategoryRepository.ts';

interface CategoryRow extends QueryResultRow {
  id: string;
  name: string;
  name_gu: string;
  description: string | null;
  template_count: number;
  is_featured: boolean;
}

function toCategory(row: CategoryRow): CategoryItem {
  return {
    id: row.id,
    name: row.name,
    nameGu: row.name_gu || row.name,
    templateCount: Number(row.template_count),
    description: row.description ?? '',
    featured: row.is_featured,
  };
}

const CATEGORY_SELECT = `SELECT c.id::text, c.name, c.name_gu, c.description,
                                COUNT(t.id)::int AS template_count, c.is_featured
                         FROM template_categories c
                         LEFT JOIN templates t ON t.category_id = c.id`;

function categorySlug(name: string, id: string): string {
  const base = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100) || 'category';
  return `${base}-${id.replaceAll('-', '').slice(0, 12)}`;
}

export class CategoryRepositoryImpl implements CategoryRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async getAll(): Promise<CategoryItem[]> {
    const result = await this.pool.query<CategoryRow>(
      `${CATEGORY_SELECT}
       GROUP BY c.id
       ORDER BY c.display_order, c.created_at`
    );
    return result.rows.map(toCategory);
  }

  async create(input: CategoryInput): Promise<CategoryItem> {
    const id = randomUUID();
    const result = await this.pool.query<CategoryRow>(
      `WITH inserted AS (
         INSERT INTO template_categories (id, name, name_gu, slug, description, is_featured, display_order)
         SELECT $1::uuid, $2, $3, $4, $5, $6, COALESCE(MAX(display_order), 0) + 1
         FROM template_categories
         RETURNING id, name, name_gu, description, is_featured
       )
       SELECT inserted.id::text, inserted.name, inserted.name_gu, inserted.description,
              0::int AS template_count, inserted.is_featured
       FROM inserted`,
      [id, input.name, input.nameGu || input.name, categorySlug(input.name, id), input.description, input.featured]
    );
    return toCategory(result.rows[0]);
  }

  async update(id: string, changes: CategoryUpdate): Promise<CategoryItem> {
    const result = await this.pool.query<CategoryRow>(
      `WITH updated AS (
         UPDATE template_categories
         SET name = COALESCE($2, name),
             name_gu = COALESCE($3, name_gu),
             description = COALESCE($4, description),
             is_featured = COALESCE($5, is_featured),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1::uuid
         RETURNING id, name, name_gu, description, is_featured
       )
       SELECT updated.id::text, updated.name, updated.name_gu, updated.description,
              COUNT(t.id)::int AS template_count, updated.is_featured
       FROM updated
       LEFT JOIN templates t ON t.category_id = updated.id
       GROUP BY updated.id, updated.name, updated.name_gu, updated.description, updated.is_featured`,
      [
        id,
        changes.name ?? null,
        changes.nameGu ?? null,
        changes.description ?? null,
        changes.featured ?? null,
      ]
    );
    if (!result.rows[0]) throw new AppError(`Category "${id}" was not found.`, 404);
    return toCategory(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.pool.query<{ id: string }>(
      `DELETE FROM template_categories c
       WHERE c.id = $1::uuid
         AND NOT EXISTS (SELECT 1 FROM templates t WHERE t.category_id = c.id)
       RETURNING c.id::text`,
      [id]
    );
    if (result.rowCount) return;

    const category = await this.pool.query<{ template_count: number }>(
      `SELECT COUNT(t.id)::int AS template_count
       FROM template_categories c
       LEFT JOIN templates t ON t.category_id = c.id
       WHERE c.id = $1::uuid
       GROUP BY c.id`,
      [id]
    );
    if (!category.rows[0]) throw new AppError(`Category "${id}" was not found.`, 404);
    throw new AppError('This category cannot be deleted while templates are assigned to it.', 409);
  }
}
