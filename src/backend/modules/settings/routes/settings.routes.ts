import { Router } from 'express';
import { validateRequest } from '../../../common/middleware/validation.middleware.ts';
import { API_ROUTES } from '../../../constants/api.constants.ts';
import type { createSettingsController } from '../controller/SettingsController.ts';
import { settingsUpdateSchema } from '../validators/settings.validators.ts';

export function createSettingsRoutes(
  controller: ReturnType<typeof createSettingsController>
): Router {
  const router = Router();
  router.get(API_ROUTES.SETTINGS, controller.get);
  router.patch(
    API_ROUTES.SETTINGS,
    validateRequest(settingsUpdateSchema, 'body'),
    controller.update
  );
  return router;
}
