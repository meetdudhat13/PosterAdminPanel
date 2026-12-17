import type { SettingsRecord, SettingsUpdate } from '../dto/settings.dto.ts';
import type { SettingsRepository } from '../repository/SettingsRepository.ts';

export class SettingsService {
  private readonly repository: SettingsRepository;

  constructor(repository: SettingsRepository) {
    this.repository = repository;
  }

  get(): Promise<SettingsRecord> {
    return this.repository.get();
  }

  update(changes: SettingsUpdate): Promise<SettingsRecord> {
    return this.repository.update(changes);
  }
}
