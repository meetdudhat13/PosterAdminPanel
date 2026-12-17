import type { WeddingEventItem } from '../../../../types/index.ts';
import type { WeddingEventInput, WeddingEventUpdate } from '../dto/wedding-event.dto.ts';

export interface WeddingEventRepository {
  getAll(): Promise<WeddingEventItem[]>;
  create(input: WeddingEventInput): Promise<WeddingEventItem>;
  update(id: string, changes: WeddingEventUpdate): Promise<WeddingEventItem>;
  delete(id: string): Promise<void>;
}
