import type { AssetItem } from '../../../../types/index.ts';
import type { AssetInput, AssetUpdate, AssetFileType } from '../dto/asset.dto.ts';

export interface NewAssetRecord extends AssetInput {
  id: string;
  fileType: AssetFileType;
  storageKey: string;
  mimeType: string;
  fileSize: number;
  dimensions: string;
}

export interface AssetFileRecord {
  storageKey: string;
  fileType: AssetFileType;
  mimeType: string;
  name: string;
}

export interface AssetRepository {
  getAll(): Promise<AssetItem[]>;
  create(asset: NewAssetRecord): Promise<AssetItem>;
  update(id: string, changes: AssetUpdate): Promise<AssetItem>;
  deleteMany(ids: string[]): Promise<string[]>;
  replaceFile(id: string, file: Pick<NewAssetRecord, 'fileType' | 'storageKey' | 'mimeType' | 'fileSize' | 'dimensions'>): Promise<string>;
  getFile(id: string): Promise<AssetFileRecord>;
}
