import { Router } from 'express';
import { validateRequest } from '../../../common/middleware/validation.middleware.ts';
import { API_ROUTES } from '../../../constants/api.constants.ts';
import type { createWeddingEventController } from '../controller/WeddingEventController.ts';
import {
  weddingEventIdParamsSchema,
  weddingEventInputSchema,
  weddingEventUpdateSchema,
} from '../validators/wedding-event.validators.ts';

export function createWeddingEventRoutes(
  controller: ReturnType<typeof createWeddingEventController>
): Router {
  const router = Router();
  router.get(API_ROUTES.WEDDING_EVENTS, controller.list);
  router.post(
    API_ROUTES.WEDDING_EVENTS,
    validateRequest(weddingEventInputSchema, 'body'),
    controller.create
  );
  router.patch(
    API_ROUTES.WEDDING_EVENT_BY_ID,
    validateRequest(weddingEventIdParamsSchema, 'params'),
    validateRequest(weddingEventUpdateSchema, 'body'),
    controller.update
  );
  router.delete(
    API_ROUTES.WEDDING_EVENT_BY_ID,
    validateRequest(weddingEventIdParamsSchema, 'params'),
    controller.remove
  );
  return router;
}
