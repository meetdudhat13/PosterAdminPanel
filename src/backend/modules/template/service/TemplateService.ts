import type { TemplateRepository } from '../repository/TemplateRepository.ts';
import type { KankotriTemplate } from '../../../../types/index.ts';

export class TemplateService {
  private readonly repository: TemplateRepository;

  constructor(repository: TemplateRepository) {
    this.repository = repository;
  }

  getAll(): Promise<KankotriTemplate[]> {
    return this.repository.getAll();
  }

  applyChanges(upsert: KankotriTemplate[], deleteIds: string[]): Promise<void> {
    return this.repository.applyChanges(upsert, deleteIds);
  }
}
