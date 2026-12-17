import type { FontFormat } from './FontRepository.ts';

export interface FontStorage {
  save(buffer: Buffer, format: FontFormat): Promise<string>;
  read(storageKey: string): Promise<Buffer>;
  delete(storageKey: string): Promise<void>;
}
