import { Router } from 'express';
import { validateRequest } from '../../../common/middleware/validation.middleware.ts';
import { API_ROUTES } from '../../../constants/api.constants.ts';
import type { createTemplateController } from '../controller/TemplateController.ts';
import { templateChangesBodySchema } from '../validators/template.validators.ts';

export function createTemplateRoutes(
  controller: ReturnType<typeof createTemplateController>
): Router {
  const router = Router();
  router.get(API_ROUTES.TEMPLATES, controller.list);
  router.patch(
    API_ROUTES.TEMPLATES,
    validateRequest(templateChangesBodySchema, 'body'),
    controller.applyChanges
  );
  return router;
}
