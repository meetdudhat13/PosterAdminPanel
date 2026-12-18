import type { ResourceName, StoredRecord, StudioSnapshot } from '../dto/studio.dto.ts';

export interface StudioRepository {
  getSnapshot(): Promise<StudioSnapshot>;
  applyChanges(resource: ResourceName, upsert: StoredRecord[], deleteIds: string[]): Promise<void>;
  checkConnection(): Promise<void>;
}
