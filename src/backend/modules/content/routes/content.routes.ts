import { Router } from 'express';
import { validateRequest } from '../../../common/middleware/validation.middleware.ts';
import { API_ROUTES } from '../../../constants/api.constants.ts';
import type { createContentController } from '../controller/ContentController.ts';
import { contentIdParamsSchema, contentInputSchema, contentUpdateSchema } from '../validators/content.validators.ts';

export function createContentRoutes(controller: ReturnType<typeof createContentController>): Router {
  const router = Router();
  router.get(API_ROUTES.CONTENTS, controller.list);
  router.post(API_ROUTES.CONTENTS, validateRequest(contentInputSchema, 'body'), controller.create);
  router.patch(
    API_ROUTES.CONTENT_BY_ID,
    validateRequest(contentIdParamsSchema, 'params'),
    validateRequest(contentUpdateSchema, 'body'),
    controller.update
  );
  router.delete(
    API_ROUTES.CONTENT_BY_ID,
    validateRequest(contentIdParamsSchema, 'params'),
    controller.remove
  );
  return router;
}
