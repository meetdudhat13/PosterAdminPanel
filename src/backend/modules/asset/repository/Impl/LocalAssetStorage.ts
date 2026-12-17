import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { AppError } from '../../../../common/errors/AppError.ts';
import type { AssetFileType } from '../../dto/asset.dto.ts';
import type { AssetStorage } from '../AssetStorage.ts';

const EXTENSIONS: Record<AssetFileType, string> = {
  SVG: '.svg',
  PNG: '.png',
  WEBP: '.webp',
  JPEG: '.jpg',
};

export class LocalAssetStorage implements AssetStorage {
  private readonly directory: string;

  constructor(directory: string) {
    this.directory = path.resolve(directory);
  }

  async save(buffer: Buffer, fileType: AssetFileType): Promise<string> {
    await mkdir(this.directory, { recursive: true });
    const key = `${randomUUID()}${EXTENSIONS[fileType]}`;
    await writeFile(this.resolveKey(key), buffer, { flag: 'wx' });
    return key;
  }

  async read(key: string): Promise<Buffer> {
    try {
      return await readFile(this.resolveKey(key));
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
        throw new AppError('Asset file is missing from storage.', 404);
      }
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await unlink(this.resolveKey(key));
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') return;
      throw error;
    }
  }

  private resolveKey(key: string): string {
    if (!/^[\da-f-]{36}\.(svg|png|webp|jpg)$/i.test(key)) {
      throw new AppError('Invalid asset storage key.', 400);
    }
    return path.join(this.directory, key);
  }
}
