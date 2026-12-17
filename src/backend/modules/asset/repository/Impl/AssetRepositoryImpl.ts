import type { Pool, QueryResultRow } from 'pg';
import type { AssetItem } from '../../../../../types/index.ts';
import { AppError } from '../../../../common/errors/AppError.ts';
import type { AssetCategory, AssetFileType, AssetUpdate } from '../../dto/asset.dto.ts';
import type { AssetInput } from '../../dto/asset.dto.ts';
import type { AssetFileRecord, AssetRepository, NewAssetRecord } from '../AssetRepository.ts';

interface AssetRow extends QueryResultRow {
  id: string;
  name: string;
  asset_type: string;
  storage_key: string;
  file_url: string;
  mime_type: string | null;
  width: number | null;
  height: number | null;
  file_size: string | number | null;
  metadata: Record<string, unknown>;
  is_active: boolean;
  created_at: Date | string;
}

interface AssetFileRow extends QueryResultRow {
  storage_key: string;
  mime_type: string | null;
  name: string;
  metadata: Record<string, unknown>;
}

const CATEGORY_TO_TYPE: Record<AssetCategory, string> = {
  Backgrounds: 'BACKGROUND',
  Borders: 'FRAME',
  'Ganesh Illustrations': 'ILLUSTRATION',
  'Religious Symbols': 'ICON',
  'Floral Decorations': 'DECORATION',
  'Mandap Illustrations': 'ILLUSTRATION',
  Patterns: 'BACKGROUND',
  'Photo Frames': 'FRAME',
  Stickers: 'DECORATION',
  Icons: 'ICON',
};

function isAssetCategory(value: unknown): value is AssetCategory {
  return typeof value === 'string' && Object.hasOwn(CATEGORY_TO_TYPE, value);
}

function fileTypeFromMetadata(metadata: Record<string, unknown>, key: string): AssetFileType {
  if (
    metadata.fileType === 'SVG' ||
    metadata.fileType === 'PNG' ||
    metadata.fileType === 'WEBP' ||
    metadata.fileType === 'JPEG'
  ) {
    return metadata.fileType;
  }
  const extension = key.split('.').pop()?.toUpperCase();
  if (extension === 'PNG' || extension === 'WEBP') return extension;
  return extension === 'JPG' || extension === 'JPEG' ? 'JPEG' : 'SVG';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function toAsset(row: AssetRow): AssetItem {
  const metadata = row.metadata ?? {};
  const uploadedAt = row.created_at instanceof Date
    ? row.created_at.toISOString().slice(0, 10)
    : String(row.created_at).slice(0, 10);
  const category = isAssetCategory(metadata.category) ? metadata.category : 'Icons';
  const fileType = fileTypeFromMetadata(metadata, row.storage_key);
  const fileSize = Number(row.file_size ?? 0);
  return {
    id: row.id,
    name: row.name,
    category,
    style: typeof metadata.style === 'string' ? metadata.style : 'Traditional',
    colorTag: typeof metadata.colorTag === 'string' ? metadata.colorTag : 'Burgundy',
    fileType,
    dimensions:
      typeof metadata.dimensions === 'string'
        ? metadata.dimensions
        : row.width && row.height
          ? `${row.width} × ${row.height}`
          : 'Vector',
    fileSize: formatBytes(fileSize),
    uploadedAt,
    ...(typeof metadata.artworkKey === 'string' ? { artworkKey: metadata.artworkKey as AssetItem['artworkKey'] } : {}),
    previewBg: typeof metadata.previewBg === 'string' ? metadata.previewBg : '#FFFDF7',
    previewAccent: typeof metadata.previewAccent === 'string' ? metadata.previewAccent : '#862C43',
    tags: Array.isArray(metadata.tags) ? metadata.tags.filter((tag): tag is string => typeof tag === 'string') : [],
    fileUrl: row.file_url,
    mimeType: row.mime_type ?? 'application/octet-stream',
    isActive: row.is_active,
  };
}

function metadataFromInput(input: AssetInput & Partial<Pick<NewAssetRecord, 'fileType' | 'dimensions'>>): Record<string, unknown> {
  return {
    category: input.category,
    style: input.style,
    colorTag: input.colorTag,
    fileType: input.fileType,
    dimensions: input.dimensions,
    artworkKey: input.artworkKey,
    previewBg: input.previewBg,
    previewAccent: input.previewAccent,
    tags: input.tags,
  };
}

export class AssetRepositoryImpl implements AssetRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async getAll(): Promise<AssetItem[]> {
    const result = await this.pool.query<AssetRow>(
      `SELECT id::text, name, asset_type, storage_key, file_url, mime_type,
              width, height, file_size, metadata, is_active, created_at
       FROM assets
       ORDER BY created_at DESC`
    );
    return result.rows.map(toAsset);
  }

  async create(asset: NewAssetRecord): Promise<AssetItem> {
    const result = await this.pool.query<AssetRow>(
      `INSERT INTO assets (
         id, name, asset_type, storage_key, file_url, mime_type, width, height,
         file_size, metadata, is_active
       ) VALUES ($1::uuid, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, TRUE)
       RETURNING id::text, name, asset_type, storage_key, file_url, mime_type,
                 width, height, file_size, metadata, is_active, created_at`,
      [
        asset.id,
        asset.name,
        CATEGORY_TO_TYPE[asset.category],
        asset.storageKey,
        `/assets/${encodeURIComponent(asset.id)}/file`,
        asset.mimeType,
        asset.dimensions === 'Vector' ? null : Number(asset.dimensions.split(' × ')[0]),
        asset.dimensions === 'Vector' ? null : Number(asset.dimensions.split(' × ')[1]),
        asset.fileSize,
        JSON.stringify(metadataFromInput(asset)),
      ]
    );
    return toAsset(result.rows[0]);
  }

  async update(id: string, changes: AssetUpdate): Promise<AssetItem> {
    const result = await this.pool.query<AssetRow>(
      `UPDATE assets
       SET name = COALESCE($2, name),
           asset_type = COALESCE($3, asset_type),
           metadata = metadata || $4::jsonb,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1::uuid
       RETURNING id::text, name, asset_type, storage_key, file_url, mime_type,
                 width, height, file_size, metadata, is_active, created_at`,
      [
        id,
        changes.name ?? null,
        changes.category ? CATEGORY_TO_TYPE[changes.category] : null,
        JSON.stringify(changes),
      ]
    );
    if (!result.rows[0]) throw new AppError(`Asset "${id}" was not found.`, 404);
    return toAsset(result.rows[0]);
  }

  async deleteMany(ids: string[]): Promise<string[]> {
    if (ids.length === 0) return [];
    const result = await this.pool.query<{ storage_key: string }>(
      `DELETE FROM assets
       WHERE id = ANY($1::uuid[])
         AND (SELECT COUNT(*) FROM assets WHERE id = ANY($1::uuid[])) = cardinality($1::uuid[])
       RETURNING storage_key`,
      [ids]
    );
    if (result.rowCount !== ids.length) {
      throw new AppError('One or more selected assets were not found.', 404);
    }
    return result.rows.map((row) => row.storage_key);
  }

  async replaceFile(
    id: string,
    file: Pick<NewAssetRecord, 'fileType' | 'storageKey' | 'mimeType' | 'fileSize' | 'dimensions'>
  ): Promise<string> {
    const dimensions = file.dimensions === 'Vector' ? null : file.dimensions.split(' × ').map(Number);
    const result = await this.pool.query<{ storage_key: string }>(
      `UPDATE assets
       SET storage_key = $2, file_url = $3, mime_type = $4,
           width = $5, height = $6, file_size = $7,
           metadata = metadata || $8::jsonb,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1::uuid
       RETURNING storage_key`,
      [
        id,
        file.storageKey,
        `/assets/${encodeURIComponent(id)}/file`,
        file.mimeType,
        dimensions?.[0] ?? null,
        dimensions?.[1] ?? null,
        file.fileSize,
        JSON.stringify({ fileType: file.fileType, dimensions: file.dimensions }),
      ]
    );
    if (!result.rows[0]) throw new AppError(`Asset "${id}" was not found.`, 404);
    return result.rows[0].storage_key;
  }

  async getFile(id: string): Promise<AssetFileRecord> {
    const result = await this.pool.query<AssetFileRow>(
      `SELECT storage_key, mime_type, name, metadata
       FROM assets
       WHERE id = $1::uuid`,
      [id]
    );
    const row = result.rows[0];
    if (!row) throw new AppError(`Asset "${id}" was not found.`, 404);
    return {
      storageKey: row.storage_key,
      fileType: fileTypeFromMetadata(row.metadata ?? {}, row.storage_key),
      mimeType: row.mime_type ?? 'application/octet-stream',
      name: row.name,
    };
  }
}
