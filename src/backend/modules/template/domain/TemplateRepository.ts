import type { KankotriTemplate } from '../../../../types/index.ts';

export interface TemplateRepository {
  getAll(): Promise<KankotriTemplate[]>;
  applyChanges(upsert: KankotriTemplate[], deleteIds: string[]): Promise<void>;
}
