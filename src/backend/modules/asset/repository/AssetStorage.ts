import type { AssetFileType } from '../dto/asset.dto.ts';

export interface AssetStorage {
  save(buffer: Buffer, fileType: AssetFileType): Promise<string>;
  read(storageKey: string): Promise<Buffer>;
  delete(storageKey: string): Promise<void>;
}
