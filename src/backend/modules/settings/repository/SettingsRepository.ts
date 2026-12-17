import type { SettingsRecord, SettingsUpdate } from '../dto/settings.dto.ts';

export interface SettingsRepository {
  get(): Promise<SettingsRecord>;
  update(changes: SettingsUpdate): Promise<SettingsRecord>;
}
