import type { Request, RequestHandler } from 'express';
import { asyncHandler } from '../../../common/utils/asyncHandler.ts';
import { AppError } from '../../../common/errors/AppError.ts';
import type { WeddingEventInput, WeddingEventUpdate } from '../dto/wedding-event.dto.ts';
import type { WeddingEventService } from '../service/WeddingEventService.ts';

function getId(request: Request): string {
  const id = request.params.id;
  if (!id || Array.isArray(id)) throw new AppError('Wedding event id is required.', 400);
  return id;
}

export function createWeddingEventController(service: WeddingEventService) {
  const list: RequestHandler = asyncHandler(async (_request, response) => {
    response.json({ success: true, data: await service.getAll() });
  });

  const create: RequestHandler = asyncHandler(async (request, response) => {
    const event = await service.create(request.body as WeddingEventInput);
    response.status(201).json({ success: true, data: event });
  });

  const update: RequestHandler = asyncHandler(async (request, response) => {
    const event = await service.update(getId(request), request.body as WeddingEventUpdate);
    response.json({ success: true, data: event });
  });

  const remove: RequestHandler = asyncHandler(async (request, response) => {
    await service.delete(getId(request));
    response.sendStatus(204);
  });

  return { list, create, update, remove };
}
