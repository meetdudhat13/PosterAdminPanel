import type { Request, RequestHandler } from 'express';
import { asyncHandler } from '../../../common/utils/asyncHandler.ts';
import { AppError } from '../../../common/errors/AppError.ts';
import type { AssetInput, AssetUpdate } from '../dto/asset.dto.ts';
import type { AssetService } from '../service/AssetService.ts';

function getId(request: Request): string {
  const id = request.params.id;
  if (!id || Array.isArray(id)) throw new AppError('Asset id is required.', 400);
  return id;
}

function getUploadedFile(request: Request) {
  const file = request.file;
  if (!file) throw new AppError('Choose an asset file to upload.', 400);
  return {
    originalName: file.originalname,
    mimeType: file.mimetype,
    buffer: file.buffer,
    size: file.size,
  };
}

export function createAssetController(service: AssetService) {
  const list: RequestHandler = asyncHandler(async (_request, response) => {
    response.json({ success: true, data: await service.getAll() });
  });

  const create: RequestHandler = asyncHandler(async (request, response) => {
    const asset = await service.create(request.body as AssetInput, getUploadedFile(request));
    response.status(201).json({ success: true, data: asset });
  });

  const update: RequestHandler = asyncHandler(async (request, response) => {
    const asset = await service.update(getId(request), request.body as AssetUpdate);
    response.json({ success: true, data: asset });
  });

  const replaceFile: RequestHandler = asyncHandler(async (request, response) => {
    const asset = await service.replaceFile(getId(request), getUploadedFile(request));
    response.json({ success: true, data: asset });
  });

  const remove: RequestHandler = asyncHandler(async (request, response) => {
    await service.deleteMany([getId(request)]);
    response.sendStatus(204);
  });

  const removeMany: RequestHandler = asyncHandler(async (request, response) => {
    await service.deleteMany((request.body as { ids: string[] }).ids);
    response.sendStatus(204);
  });

  const file: RequestHandler = asyncHandler(async (request, response) => {
    const assetFile = await service.getFile(getId(request));
    response
      .type(assetFile.mimeType)
      .set('X-Content-Type-Options', 'nosniff')
      .set('Cache-Control', 'private, max-age=3600')
      .set(
        'Content-Security-Policy',
        "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox"
      )
      .set('Content-Disposition', `inline; filename="${assetFile.name.replace(/["\\\r\n]/g, '_')}"`)
      .send(assetFile.buffer);
  });

  return { list, create, update, replaceFile, remove, removeMany, file };
}
