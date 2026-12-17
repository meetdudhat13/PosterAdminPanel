import { randomUUID } from 'node:crypto';
import type { Pool, QueryResultRow } from 'pg';
import type { WeddingEventItem } from '../../../../../types/index.ts';
import { AppError } from '../../../../common/errors/AppError.ts';
import type { WeddingEventInput, WeddingEventUpdate } from '../../dto/wedding-event.dto.ts';
import type { WeddingEventRepository } from '../WeddingEventRepository.ts';

interface WeddingEventRow extends QueryResultRow {
  id: string;
  name_gu: string;
  name_en: string;
  default_time: string;
  description: string;
  icon_key: WeddingEventItem['iconKey'];
  display_order: number;
  is_active: boolean;
}

function toWeddingEvent(row: WeddingEventRow): WeddingEventItem {
  return {
    id: row.id,
    nameGu: row.name_gu,
    nameEn: row.name_en,
    defaultTime: row.default_time,
    description: row.description,
    iconKey: row.icon_key,
    order: row.display_order,
    isActive: row.is_active,
  };
}

const RETURNING_COLUMNS = `id::text, name_gu, name_en, default_time, description,
                          icon_key, display_order, is_active`;

export class WeddingEventRepositoryImpl implements WeddingEventRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async getAll(): Promise<WeddingEventItem[]> {
    const result = await this.pool.query<WeddingEventRow>(
      `SELECT ${RETURNING_COLUMNS}
       FROM wedding_event_presets
       ORDER BY display_order, created_at`
    );
    return result.rows.map(toWeddingEvent);
  }

  async create(input: WeddingEventInput): Promise<WeddingEventItem> {
    const result = await this.pool.query<WeddingEventRow>(
      `INSERT INTO wedding_event_presets (
         id, name_gu, name_en, default_time, description, icon_key, display_order, is_active
       )
       SELECT $1::uuid, $2, $3, $4, $5, $6, COALESCE(MAX(display_order), 0) + 1, $7
       FROM wedding_event_presets
       RETURNING ${RETURNING_COLUMNS}`,
      [
        randomUUID(),
        input.nameGu,
        input.nameEn,
        input.defaultTime,
        input.description,
        input.iconKey,
        input.isActive,
      ]
    );
    return toWeddingEvent(result.rows[0]);
  }

  async update(id: string, changes: WeddingEventUpdate): Promise<WeddingEventItem> {
    const result = await this.pool.query<WeddingEventRow>(
      `UPDATE wedding_event_presets
       SET name_gu = COALESCE($2, name_gu),
           name_en = COALESCE($3, name_en),
           default_time = COALESCE($4, default_time),
           description = COALESCE($5, description),
           icon_key = COALESCE($6, icon_key),
           is_active = COALESCE($7, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1::uuid
       RETURNING ${RETURNING_COLUMNS}`,
      [
        id,
        changes.nameGu ?? null,
        changes.nameEn ?? null,
        changes.defaultTime ?? null,
        changes.description ?? null,
        changes.iconKey ?? null,
        changes.isActive ?? null,
      ]
    );
    if (!result.rows[0]) throw new AppError(`Wedding event "${id}" was not found.`, 404);
    return toWeddingEvent(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const result = await this.pool.query(
      'DELETE FROM wedding_event_presets WHERE id = $1::uuid',
      [id]
    );
    if (!result.rowCount) throw new AppError(`Wedding event "${id}" was not found.`, 404);
  }
}
