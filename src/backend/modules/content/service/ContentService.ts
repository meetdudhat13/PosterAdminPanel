import type { GujaratiContentItem } from '../../../../types/index.ts';
import type { ContentInput, ContentUpdate } from '../dto/content.dto.ts';
import type { ContentRepository } from '../repository/ContentRepository.ts';

export class ContentService {
  private readonly repository: ContentRepository;

  constructor(repository: ContentRepository) {
    this.repository = repository;
  }

  getAll(): Promise<GujaratiContentItem[]> {
    return this.repository.getAll();
  }

  create(input: ContentInput): Promise<GujaratiContentItem> {
    return this.repository.create(input);
  }

  update(id: string, changes: ContentUpdate): Promise<GujaratiContentItem> {
    return this.repository.update(id, changes);
  }

  delete(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
