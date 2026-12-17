import type { GujaratiContentItem } from '../../../../types/index.ts';
import type { ContentInput, ContentUpdate } from '../dto/content.dto.ts';

export interface ContentRepository {
  getAll(): Promise<GujaratiContentItem[]>;
  create(input: ContentInput): Promise<GujaratiContentItem>;
  update(id: string, changes: ContentUpdate): Promise<GujaratiContentItem>;
  delete(id: string): Promise<void>;
  migrateLegacyContents(): Promise<void>;
}
