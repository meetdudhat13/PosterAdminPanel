import type { RequestHandler } from 'express';
import { asyncHandler } from '../../../common/utils/asyncHandler.ts';
import { ValidationError } from '../../../common/errors/ValidationError.ts';
import { AppError } from '../../../common/errors/AppError.ts';
import type { Request } from 'express';
import type { FontItem } from '../../../../types/index.ts';
import type { FontService } from '../service/FontService.ts';
import type { FontUploadInput } from '../dto/font.types.ts';

const MIME_TYPES = {
  TTF: 'font/ttf',
  OTF: 'font/otf',
  WOFF: 'font/woff',
  WOFF2: 'font/woff2',
} as const;

function getFontId(request: Request): string {
  const rawId = request.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  if (!id) throw new AppError('Font id is required.', 400);
  return id;
}

export function createFontController(service: FontService) {
  const list: RequestHandler = asyncHandler(async (_request, response) => {
    response.json({ success: true, data: await service.getAll() });
  });

  const create: RequestHandler = asyncHandler(async (request, response) => {
    const file = request.file;
    if (!file) {
      throw new ValidationError('Font file is required.', [
        { field: 'fontFile', message: 'Choose a font file to upload.' },
      ]);
    }
    const font = await service.create(request.body as FontUploadInput, {
      originalName: file.originalname,
      buffer: file.buffer,
      size: file.size,
    });
    response.status(201).json({ success: true, data: font });
  });

  const update: RequestHandler = asyncHandler(async (request, response) => {
    const font = await service.update(
      getFontId(request),
      request.body as { name?: string; status?: FontItem['status'] }
    );
    response.json({ success: true, data: font });
  });

  const remove: RequestHandler = asyncHandler(async (request, response) => {
    await service.delete(getFontId(request));
    response.sendStatus(204);
  });

  const file: RequestHandler = asyncHandler(async (request, response) => {
    const fontFile = await service.getFile(getFontId(request));
    response
      .type(MIME_TYPES[fontFile.format])
      .set('Cache-Control', 'private, max-age=3600')
      .send(fontFile.buffer);
  });

  return { list, create, update, remove, file };
}
