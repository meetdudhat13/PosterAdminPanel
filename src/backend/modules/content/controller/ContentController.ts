import type { RequestHandler } from 'express';
import { asyncHandler } from '../../../common/utils/asyncHandler.ts';
import type { ContentInput, ContentUpdate } from '../dto/content.dto.ts';
import type { ContentService } from '../service/ContentService.ts';

export function createContentController(service: ContentService) {
  const list: RequestHandler = asyncHandler(async (_request, response) => {
    response.json({ success: true, data: await service.getAll() });
  });

  const create: RequestHandler = asyncHandler(async (request, response) => {
    const content = await service.create(request.body as ContentInput);
    response.status(201).json({ success: true, data: content });
  });

  const update: RequestHandler = asyncHandler(async (request, response) => {
    const content = await service.update(
      String(request.params.id),
      request.body as ContentUpdate
    );
    response.json({ success: true, data: content });
  });

  const remove: RequestHandler = asyncHandler(async (request, response) => {
    await service.delete(String(request.params.id));
    response.sendStatus(204);
  });

  return { list, create, update, remove };
}
