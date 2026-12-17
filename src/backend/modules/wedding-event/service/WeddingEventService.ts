import type { WeddingEventItem } from '../../../../types/index.ts';
import type { WeddingEventInput, WeddingEventUpdate } from '../dto/wedding-event.dto.ts';
import type { WeddingEventRepository } from '../repository/WeddingEventRepository.ts';

export class WeddingEventService {
  private readonly repository: WeddingEventRepository;

  constructor(repository: WeddingEventRepository) {
    this.repository = repository;
  }

  getAll(): Promise<WeddingEventItem[]> {
    return this.repository.getAll();
  }

  create(input: WeddingEventInput): Promise<WeddingEventItem> {
    return this.repository.create(input);
  }

  update(id: string, changes: WeddingEventUpdate): Promise<WeddingEventItem> {
    return this.repository.update(id, changes);
  }

  delete(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
