import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import { env } from '../config/env.ts';

const migrationPath = fileURLToPath(new URL('./migrations/001_create_studio_records.sql', import.meta.url));
const templateMigrationPath = fileURLToPath(new URL('./migrations/002_template_module.sql', import.meta.url));
const fontMigrationPath = fileURLToPath(new URL('./migrations/003_font_module.sql', import.meta.url));
const contentMigrationPath = fileURLToPath(new URL('./migrations/004_gujarati_content_module.sql', import.meta.url));
const weddingEventsMigrationPath = fileURLToPath(new URL('./migrations/005_wedding_events.sql', import.meta.url));
const categoryMigrationPath = fileURLToPath(new URL('./migrations/006_category_module.sql', import.meta.url));
const settingsMigrationPath = fileURLToPath(new URL('./migrations/007_settings_module.sql', import.meta.url));

export const pool = new Pool({
  connectionString: env.databaseUrl,
  max: env.databasePoolSize,
  idleTimeoutMillis: env.databaseIdleTimeoutMs,
  connectionTimeoutMillis: env.databaseConnectionTimeoutMs,
  ...(env.databaseSsl ? { ssl: { rejectUnauthorized: true } } : {}),
});

export async function initializeDatabase(): Promise<void> {
  const migrations = await Promise.all([
    readFile(migrationPath, 'utf8'),
    readFile(templateMigrationPath, 'utf8'),
    readFile(fontMigrationPath, 'utf8'),
    readFile(contentMigrationPath, 'utf8'),
    readFile(weddingEventsMigrationPath, 'utf8'),
    readFile(categoryMigrationPath, 'utf8'),
    readFile(settingsMigrationPath, 'utf8'),
  ]);
  for (const migration of migrations) await pool.query(migration);
}
