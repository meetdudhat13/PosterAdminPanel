import type { RequestHandler } from 'express';
import { asyncHandler } from '../../../../common/utils/asyncHandler.ts';
import type { StudioService } from '../../application/StudioService.ts';
import type { ResourceName, StoredRecord } from '../../domain/resources.ts';

export function createStudioController(service: StudioService) {
  const health: RequestHandler = asyncHandler(async (_request, response) => {
    await service.checkConnection();
    response.json({ status: 'ok', database: 'connected' });
  });

  const getSnapshot: RequestHandler = asyncHandler(async (_request, response) => {
    const snapshot = await service.getSnapshot();
    response.json(snapshot);
  });

  const applyChanges: RequestHandler = asyncHandler(async (request, response) => {
    const resource = request.params.resource as ResourceName;
    const { upsert, deleteIds } = request.body as {
      upsert: StoredRecord[];
      deleteIds: string[];
    };
    await service.applyChanges(resource, upsert, deleteIds);
    response.sendStatus(204);
  });

  return { health, getSnapshot, applyChanges };
}
