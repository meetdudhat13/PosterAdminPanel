import type { RequestHandler } from 'express';
import { asyncHandler } from '../../../common/utils/asyncHandler.ts';
import type { SettingsUpdate } from '../dto/settings.dto.ts';
import type { SettingsService } from '../service/SettingsService.ts';

export function createSettingsController(service: SettingsService) {
  const get: RequestHandler = asyncHandler(async (_request, response) => {
    response.json({ success: true, data: await service.get() });
  });

  const update: RequestHandler = asyncHandler(async (request, response) => {
    const settings = await service.update(request.body as SettingsUpdate);
    response.json({ success: true, data: settings });
  });

  return { get, update };
}
