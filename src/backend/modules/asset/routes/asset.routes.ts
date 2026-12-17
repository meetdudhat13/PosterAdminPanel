import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { AppError } from '../../../common/errors/AppError.ts';
import { validateRequest } from '../../../common/middleware/validation.middleware.ts';
import { API_ROUTES } from '../../../constants/api.constants.ts';
import type { createAssetController } from '../controller/AssetController.ts';
import { assetDeleteSchema, assetIdSchema, validateAssetUpdate, validateAssetUpload } from '../validators/asset.validators.ts';

const uploadFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 1, fields: 8 },
}).single('assetFile');

function handleFileUpload(request: Request, response: Response, next: NextFunction): void {
  uploadFile(request, response, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      next(new AppError(error.message, error.code === 'LIMIT_FILE_SIZE' ? 413 : 400));
      return;
    }
    next(error);
  });
}

export function createAssetRoutes(controller: ReturnType<typeof createAssetController>): Router {
  const router = Router();
  router.get(API_ROUTES.ASSETS, controller.list);
  router.post(API_ROUTES.ASSETS, handleFileUpload, validateAssetUpload, controller.create);
  router.delete(API_ROUTES.ASSETS, validateRequest(assetDeleteSchema, 'body'), controller.removeMany);
  router.get(API_ROUTES.ASSET_FILE, validateRequest(assetIdSchema, 'params'), controller.file);
  router.put(
    API_ROUTES.ASSET_FILE,
    validateRequest(assetIdSchema, 'params'),
    handleFileUpload,
    controller.replaceFile
  );
  router.patch(
    API_ROUTES.ASSET_BY_ID,
    validateRequest(assetIdSchema, 'params'),
    validateAssetUpdate,
    controller.update
  );
  router.delete(
    API_ROUTES.ASSET_BY_ID,
    validateRequest(assetIdSchema, 'params'),
    controller.remove
  );
  return router;
}
