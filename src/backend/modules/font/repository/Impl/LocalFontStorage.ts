import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { AppError } from '../../../../common/errors/AppError.ts';
import type { FontFormat } from '../FontRepository.ts';
import type { FontStorage } from '../FontStorage.ts';

const EXTENSIONS: Record<FontFormat, string> = {
  TTF: '.ttf',
  OTF: '.otf',
  WOFF: '.woff',
  WOFF2: '.woff2',
};

export class LocalFontStorage implements FontStorage {
  private readonly directory: string;

  constructor(directory: string) {
    this.directory = path.resolve(directory);
  }

  async save(buffer: Buffer, format: FontFormat): Promise<string> {
    await mkdir(this.directory, { recursive: true });
    const storageKey = `${randomUUID()}${EXTENSIONS[format]}`;
    await writeFile(this.resolveKey(storageKey), buffer, { flag: 'wx' });
    return storageKey;
  }

  async read(storageKey: string): Promise<Buffer> {
    try {
      return await readFile(this.resolveKey(storageKey));
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
        throw new AppError('Font file is missing from storage.', 404);
      }
      throw error;
    }
  }

  async delete(storageKey: string): Promise<void> {
    try {
      await unlink(this.resolveKey(storageKey));
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
        return;
      }
      throw error;
    }
  }

  private resolveKey(storageKey: string): string {
    if (!/^[\da-f-]{36}\.(ttf|otf|woff|woff2)$/i.test(storageKey)) {
      throw new AppError('Invalid font storage key.', 400);
    }
    return path.join(this.directory, storageKey);
  }
}
