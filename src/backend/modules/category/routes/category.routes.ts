import { Router } from 'express';
import { validateRequest } from '../../../common/middleware/validation.middleware.ts';
import { API_ROUTES } from '../../../constants/api.constants.ts';
import type { createCategoryController } from '../controller/CategoryController.ts';
import {
  categoryIdParamsSchema,
  categoryInputSchema,
  categoryUpdateSchema,
} from '../validators/category.validators.ts';

export function createCategoryRoutes(
  controller: ReturnType<typeof createCategoryController>
): Router {
  const router = Router();
  router.get(API_ROUTES.CATEGORIES, controller.list);
  router.post(API_ROUTES.CATEGORIES, validateRequest(categoryInputSchema, 'body'), controller.create);
  router.patch(
    API_ROUTES.CATEGORY_BY_ID,
    validateRequest(categoryIdParamsSchema, 'params'),
    validateRequest(categoryUpdateSchema, 'body'),
    controller.update
  );
  router.delete(
    API_ROUTES.CATEGORY_BY_ID,
    validateRequest(categoryIdParamsSchema, 'params'),
    controller.remove
  );
  return router;
}
