import { randomUUID } from 'node:crypto';
import { AppError } from '../../../common/errors/AppError.ts';
import type { AssetItem } from '../../../../types/index.ts';
import type { AssetFileType, AssetInput, AssetUpdate } from '../dto/asset.dto.ts';
import type { AssetRepository, NewAssetRecord } from '../repository/AssetRepository.ts';
import type { AssetStorage } from '../repository/AssetStorage.ts';

export interface UploadedAsset {
  originalName: string;
  mimeType: string;
  buffer: Buffer;
  size: number;
}

const TYPE_BY_EXTENSION: Record<string, AssetFileType> = {
  '.svg': 'SVG',
  '.png': 'PNG',
  '.webp': 'WEBP',
  '.jpg': 'JPEG',
  '.jpeg': 'JPEG',
};

const MIME_TYPES: Record<AssetFileType, string> = {
  SVG: 'image/svg+xml',
  PNG: 'image/png',
  WEBP: 'image/webp',
  JPEG: 'image/jpeg',
};

function parseSvgDimension(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 && parsed <= 20_000 ? Math.round(parsed) : undefined;
}

function dimensionsOf(buffer: Buffer, fileType: AssetFileType): string {
  if (fileType === 'PNG' && buffer.length >= 24) {
    return `${buffer.readUInt32BE(16)} × ${buffer.readUInt32BE(20)}`;
  }
  if (fileType === 'WEBP' && buffer.length >= 30) {
    const chunk = buffer.toString('ascii', 12, 16);
    if (chunk === 'VP8X') {
      const width = 1 + buffer.readUIntLE(24, 3);
      const height = 1 + buffer.readUIntLE(27, 3);
      return `${width} × ${height}`;
    }
  }
  if (fileType === 'JPEG') {
    let offset = 2;
    while (offset + 3 < buffer.length) {
      if (buffer[offset] !== 0xff) break;
      while (buffer[offset] === 0xff) offset += 1;
      const marker = buffer[offset];
      offset += 1;
      if (marker === undefined || marker === 0xd9 || marker === 0xda) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (offset + 1 >= buffer.length) break;
      const segmentLength = buffer.readUInt16BE(offset);
      if (segmentLength < 2 || offset + segmentLength > buffer.length) break;
      if (
        [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)
      ) {
        if (segmentLength < 7) break;
        const height = buffer.readUInt16BE(offset + 3);
        const width = buffer.readUInt16BE(offset + 5);
        if (width > 0 && height > 0) return `${width} × ${height}`;
        break;
      }
      offset += segmentLength;
    }
  }
  if (fileType === 'SVG') {
    const svg = buffer.toString('utf8', 0, Math.min(buffer.length, 32_768));
    const openTag = svg.match(/<svg\b[^>]*>/i)?.[0];
    if (openTag) {
      const width = parseSvgDimension(openTag.match(/\bwidth=["']([\d.]+)(?:px)?["']/i)?.[1]);
      const height = parseSvgDimension(openTag.match(/\bheight=["']([\d.]+)(?:px)?["']/i)?.[1]);
      if (width && height) return `${width} × ${height}`;
      const viewBox = openTag.match(/\bviewBox=["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
      if (viewBox) {
        const viewWidth = parseSvgDimension(viewBox[1]);
        const viewHeight = parseSvgDimension(viewBox[2]);
        if (viewWidth && viewHeight) return `${viewWidth} × ${viewHeight}`;
      }
    }
  }
  return 'Vector';
}

function validateFile(file: UploadedAsset): { fileType: AssetFileType; dimensions: string } {
  if (file.size === 0 || file.buffer.length === 0) throw new AppError('The uploaded asset file is empty.', 400);
  const extension = file.originalName.slice(file.originalName.lastIndexOf('.')).toLowerCase();
  const fileType = TYPE_BY_EXTENSION[extension];
  if (!fileType) throw new AppError('Supported asset formats are SVG, PNG, WEBP, JPG, and JPEG.', 400);

  if (fileType === 'PNG') {
    const signature = file.buffer.subarray(0, 8);
    if (signature.length !== 8 || !signature.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
      throw new AppError('The uploaded file does not match PNG format.', 400);
    }
    if (file.buffer.length < 24 || file.buffer.readUInt32BE(16) < 1 || file.buffer.readUInt32BE(20) < 1) {
      throw new AppError('The uploaded PNG does not contain valid dimensions.', 400);
    }
  } else if (fileType === 'WEBP') {
    if (
      file.buffer.length < 12 ||
      file.buffer.toString('ascii', 0, 4) !== 'RIFF' ||
      file.buffer.toString('ascii', 8, 12) !== 'WEBP'
    ) {
      throw new AppError('The uploaded file does not match WEBP format.', 400);
    }
  } else if (fileType === 'JPEG') {
    if (
      file.buffer.length < 4 ||
      file.buffer[0] !== 0xff ||
      file.buffer[1] !== 0xd8 ||
      file.buffer[2] !== 0xff
    ) {
      throw new AppError('The uploaded file does not match JPEG format.', 400);
    }
  } else {
    const svg = file.buffer.toString('utf8');
    if (
      !/^\uFEFF?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b/i.test(svg) ||
      /<!DOCTYPE|<!ENTITY|<script\b|\bon[a-z]+\s*=|(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/|javascript:|data:text\/html)/i.test(svg)
    ) {
      throw new AppError('The uploaded SVG contains unsupported or unsafe content.', 400);
    }
  }

  return { fileType, dimensions: dimensionsOf(file.buffer, fileType) };
}

function fileRecord(file: UploadedAsset, fileType: AssetFileType, dimensions: string, storageKey: string): Pick<
  NewAssetRecord,
  'fileType' | 'storageKey' | 'mimeType' | 'fileSize' | 'dimensions'
> {
  return {
    fileType,
    storageKey,
    mimeType: MIME_TYPES[fileType],
    fileSize: file.size,
    dimensions,
  };
}

export class AssetService {
  private readonly repository: AssetRepository;
  private readonly storage: AssetStorage;

  constructor(repository: AssetRepository, storage: AssetStorage) {
    this.repository = repository;
    this.storage = storage;
  }

  getAll(): Promise<AssetItem[]> {
    return this.repository.getAll();
  }

  async create(input: AssetInput, file: UploadedAsset): Promise<AssetItem> {
    const { fileType, dimensions } = validateFile(file);
    const id = randomUUID();
    const storageKey = await this.storage.save(file.buffer, fileType);
    try {
      return await this.repository.create({
        ...input,
        id,
        ...fileRecord(file, fileType, dimensions, storageKey),
      });
    } catch (error) {
      return this.cleanupAfterFailure(storageKey, error);
    }
  }

  update(id: string, changes: AssetUpdate): Promise<AssetItem> {
    return this.repository.update(id, changes);
  }

  async replaceFile(id: string, file: UploadedAsset): Promise<AssetItem> {
    const { fileType, dimensions } = validateFile(file);
    const storageKey = await this.storage.save(file.buffer, fileType);
    let previousStorageKey: string;
    try {
      previousStorageKey = await this.repository.replaceFile(
        id,
        fileRecord(file, fileType, dimensions, storageKey)
      );
    } catch (error) {
      return this.cleanupAfterFailure(storageKey, error);
    }
    await this.storage.delete(previousStorageKey);
    const updated = await this.repository.getAll();
    const asset = updated.find((item) => item.id === id);
    if (!asset) throw new AppError(`Asset "${id}" was not found after replacing its file.`, 404);
    return asset;
  }

  async deleteMany(ids: string[]): Promise<void> {
    const storageKeys = await this.repository.deleteMany(ids);
    for (const storageKey of storageKeys) await this.storage.delete(storageKey);
  }

  async getFile(id: string): Promise<{ buffer: Buffer; mimeType: string; name: string }> {
    const file = await this.repository.getFile(id);
    return { ...file, buffer: await this.storage.read(file.storageKey) };
  }

  private async cleanupAfterFailure(storageKey: string, error: unknown): Promise<never> {
    try {
      await this.storage.delete(storageKey);
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], 'Asset operation failed and uploaded file cleanup failed.');
    }
    throw error;
  }
}
