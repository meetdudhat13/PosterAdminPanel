import type { RequestHandler } from 'express';
import { asyncHandler } from '../../../common/utils/asyncHandler.ts';
import type { KankotriTemplate } from '../../../../types/index.ts';
import type { TemplateService } from '../service/TemplateService.ts';

export function createTemplateController(service: TemplateService) {
  const list: RequestHandler = asyncHandler(async (_request, response) => {
    response.json({ success: true, data: await service.getAll() });
  });

  const applyChanges: RequestHandler = asyncHandler(async (request, response) => {
    const { upsert, deleteIds } = request.body as {
      upsert: KankotriTemplate[];
      deleteIds: string[];
    };
    await service.applyChanges(upsert, deleteIds);
    response.sendStatus(204);
  });

  return { list, applyChanges };
}
