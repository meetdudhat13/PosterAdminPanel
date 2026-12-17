import type { Pool } from 'pg';
import type { StudioRepository } from '../domain/StudioRepository.ts';
import type { ResourceName, StoredRecord, StudioSnapshot } from '../domain/resources.ts';

export class PostgresStudioRepository implements StudioRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async getSnapshot(): Promise<StudioSnapshot> {
    const result = await this.pool.query<{ resource: ResourceName; payload: StoredRecord }>(
      "SELECT resource, payload FROM studio_records WHERE resource NOT IN ('templates', 'fonts', 'contents', 'assets', 'events', 'categories', 'settings') ORDER BY updated_at DESC"
    );
    const snapshot: StudioSnapshot = {
      templates: [],
      extractionHistory: [],
      extractedElements: [],
      assets: [],
      fonts: [],
      contents: [],
      events: [],
      categories: [],
      users: [],
      activities: [],
      settings: [],
    };

    for (const row of result.rows) snapshot[row.resource].push(row.payload);
    return snapshot;
  }

  async applyChanges(resource: ResourceName, upsert: StoredRecord[], deleteIds: string[]): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [resource]);
      if (deleteIds.length > 0) {
        await client.query(
          'DELETE FROM studio_records WHERE resource = $1 AND id = ANY($2::text[])',
          [resource, deleteIds]
        );
      }
      for (const record of upsert) {
        await client.query(
          `INSERT INTO studio_records (resource, id, payload)
           VALUES ($1, $2, $3::jsonb)
           ON CONFLICT (resource, id)
           DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
          [resource, record.id, JSON.stringify(record)]
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async checkConnection(): Promise<void> {
    await this.pool.query('SELECT 1');
  }
}
