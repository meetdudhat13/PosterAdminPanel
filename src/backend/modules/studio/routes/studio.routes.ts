import { Router } from 'express';
import { validateRequest } from '../../../common/middleware/validation.middleware.ts';
import { API_ROUTES } from '../../../constants/api.constants.ts';
import type { createStudioController } from '../controller/StudioController.ts';
import { studioResourceParamsSchema, validateStudioChanges } from '../validators/studio.validators.ts';

export function createStudioRoutes(controller: ReturnType<typeof createStudioController>): Router {
  const router = Router();

  router.get(API_ROUTES.HEALTH, controller.health);
  router.get(API_ROUTES.STUDIO, controller.getSnapshot);
  router.patch(
    API_ROUTES.STUDIO_RESOURCE,
    validateRequest(studioResourceParamsSchema, 'params'),
    validateStudioChanges,
    controller.applyChanges
  );

  return router;
}
