import type { Pool, QueryResultRow } from 'pg';
import { AppError } from '../../../../common/errors/AppError.ts';
import type { SettingsRecord, SettingsUpdate } from '../../dto/settings.dto.ts';
import type { SettingsRepository } from '../SettingsRepository.ts';

interface SettingsRow extends QueryResultRow {
  id: 'default';
  studio_name: string;
  default_page_width: number;
  default_page_height: number;
  export_dpi: '300' | '600';
  ocr_engine: SettingsRecord['ocrEngine'];
  android_release_channel: SettingsRecord['androidReleaseChannel'];
  auto_save_drafts: boolean;
}

function toSettings(row: SettingsRow): SettingsRecord {
  return {
    id: row.id,
    studioName: row.studio_name,
    defaultPageWidth: row.default_page_width,
    defaultPageHeight: row.default_page_height,
    exportDpi: row.export_dpi,
    ocrEngine: row.ocr_engine,
    androidReleaseChannel: row.android_release_channel,
    autoSaveDrafts: row.auto_save_drafts,
  };
}

const SETTINGS_COLUMNS = `id, studio_name, default_page_width, default_page_height,
                         export_dpi, ocr_engine, android_release_channel, auto_save_drafts`;

export class SettingsRepositoryImpl implements SettingsRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async get(): Promise<SettingsRecord> {
    const result = await this.pool.query<SettingsRow>(
      `SELECT ${SETTINGS_COLUMNS} FROM app_settings WHERE id = 'default'`
    );
    if (!result.rows[0]) throw new AppError('Studio settings are not configured.', 503);
    return toSettings(result.rows[0]);
  }

  async update(changes: SettingsUpdate): Promise<SettingsRecord> {
    const result = await this.pool.query<SettingsRow>(
      `UPDATE app_settings
       SET studio_name = COALESCE($1, studio_name),
           default_page_width = COALESCE($2, default_page_width),
           default_page_height = COALESCE($3, default_page_height),
           export_dpi = COALESCE($4, export_dpi),
           ocr_engine = COALESCE($5, ocr_engine),
           android_release_channel = COALESCE($6, android_release_channel),
           auto_save_drafts = COALESCE($7, auto_save_drafts),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = 'default'
       RETURNING ${SETTINGS_COLUMNS}`,
      [
        changes.studioName ?? null,
        changes.defaultPageWidth ?? null,
        changes.defaultPageHeight ?? null,
        changes.exportDpi ?? null,
        changes.ocrEngine ?? null,
        changes.androidReleaseChannel ?? null,
        changes.autoSaveDrafts ?? null,
      ]
    );
    if (!result.rows[0]) throw new AppError('Studio settings are not configured.', 503);
    return toSettings(result.rows[0]);
  }
}
