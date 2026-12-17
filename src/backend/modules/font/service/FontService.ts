import { randomUUID } from 'node:crypto';
import { AppError } from '../../../common/errors/AppError.ts';
import { logger } from '../../../config/logger.config.ts';
import type { FontItem } from '../../../../types/index.ts';
import type { FontFormat, FontRepository } from '../repository/FontRepository.ts';
import type { FontStorage } from '../repository/FontStorage.ts';
import type { FontUploadInput, UploadedFont } from '../dto/font.types.ts';

const FORMAT_BY_EXTENSION: Record<string, FontFormat> = {
  '.ttf': 'TTF',
  '.otf': 'OTF',
  '.woff': 'WOFF',
  '.woff2': 'WOFF2',
};

function isValidFontFile(buffer: Buffer, format: FontFormat): boolean {
  if (buffer.length < 4) return false;
  const signature = buffer.subarray(0, 4).toString('latin1');
  switch (format) {
    case 'TTF':
      return signature === '\u0000\u0001\u0000\u0000' || signature === 'true' || signature === 'typ1';
    case 'OTF':
      return signature === 'OTTO' || signature === 'true' || signature === 'typ1';
    case 'WOFF':
      return signature === 'wOFF';
    case 'WOFF2':
      return signature === 'wOF2';
  }
}

function toKiloBytes(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export class FontService {
  private readonly repository: FontRepository;
  private readonly storage: FontStorage;

  constructor(repository: FontRepository, storage: FontStorage) {
    this.repository = repository;
    this.storage = storage;
  }

  getAll(): Promise<FontItem[]> {
    return this.repository.getAll();
  }

  async create(input: FontUploadInput, file: UploadedFont): Promise<FontItem> {
    const extension = file.originalName.slice(file.originalName.lastIndexOf('.')).toLowerCase();
    const format = FORMAT_BY_EXTENSION[extension];
    if (!format) {
      throw new AppError('Supported font formats are TTF, OTF, WOFF, and WOFF2.', 400);
    }
    if (!isValidFontFile(file.buffer, format)) {
      throw new AppError('The uploaded file does not match its font format.', 400);
    }

    const id = randomUUID();
    const cssFamily = `StudioFont_${id.replace(/-/g, '_')}`;
    const storageKey = await this.storage.save(file.buffer, format);
    try {
      return await this.repository.create({
        id,
        name: input.name,
        cssFamily,
        languages: input.languages,
        format,
        sizeBytes: file.size,
        storageKey,
      });
    } catch (error) {
      try {
        await this.storage.delete(storageKey);
      } catch (cleanupError) {
        logger.error(
          { err: cleanupError, storageKey },
          'Failed to remove font file after database registration failed'
        );
        throw new AggregateError([error, cleanupError], 'Font registration failed and uploaded file cleanup failed.');
      }
      throw error;
    }
  }

  update(id: string, changes: { name?: string; status?: FontItem['status'] }): Promise<FontItem> {
    return this.repository.update(id, changes);
  }

  async delete(id: string): Promise<void> {
    const storageKey = await this.repository.delete(id);
    if (storageKey) await this.storage.delete(storageKey);
  }

  async getFile(id: string): Promise<{ buffer: Buffer; format: FontFormat }> {
    const file = await this.repository.getFile(id);
    return { buffer: await this.storage.read(file.storageKey), format: file.format };
  }

  migrateLegacyFonts(): Promise<void> {
    return this.repository.migrateLegacyFonts();
  }

  static fileSizeLabel(bytes: number): string {
    return toKiloBytes(bytes);
  }
}
