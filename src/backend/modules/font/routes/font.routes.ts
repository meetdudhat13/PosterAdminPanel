import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { AppError } from '../../../common/errors/AppError.ts';
import { API_ROUTES } from '../../../constants/api.constants.ts';
import type { createFontController } from '../controller/FontController.ts';
import { validateFontUpdate, validateFontUpload } from '../validators/font.middleware.ts';

const uploadFontFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 1, fields: 2 },
}).single('fontFile');

function handleFontFileUpload(request: Request, response: Response, next: NextFunction): void {
  uploadFontFile(request, response, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      next(new AppError(error.message, status));
      return;
    }
    next(error);
  });
}

export function createFontRoutes(controller: ReturnType<typeof createFontController>): Router {
  const router = Router();
  router.get(API_ROUTES.FONTS, controller.list);
  router.post(API_ROUTES.FONTS, handleFontFileUpload, validateFontUpload, controller.create);
  router.get(API_ROUTES.FONT_FILE, controller.file);
  router.patch(API_ROUTES.FONT_BY_ID, validateFontUpdate, controller.update);
  router.delete(API_ROUTES.FONT_BY_ID, controller.remove);
  return router;
}
