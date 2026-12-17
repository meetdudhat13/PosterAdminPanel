import type { Request, RequestHandler } from 'express';
import { AppError } from '../../../common/errors/AppError.ts';
import { asyncHandler } from '../../../common/utils/asyncHandler.ts';
import type { CategoryInput, CategoryUpdate } from '../dto/category.dto.ts';
import type { CategoryService } from '../service/CategoryService.ts';

function getId(request: Request): string {
  const id = request.params.id;
  if (!id || Array.isArray(id)) throw new AppError('Category id is required.', 400);
  return id;
}

export function createCategoryController(service: CategoryService) {
  const list: RequestHandler = asyncHandler(async (_request, response) => {
    response.json({ success: true, data: await service.getAll() });
  });

  const create: RequestHandler = asyncHandler(async (request, response) => {
    const category = await service.create(request.body as CategoryInput);
    response.status(201).json({ success: true, data: category });
  });

  const update: RequestHandler = asyncHandler(async (request, response) => {
    const category = await service.update(getId(request), request.body as CategoryUpdate);
    response.json({ success: true, data: category });
  });

  const remove: RequestHandler = asyncHandler(async (request, response) => {
    await service.delete(getId(request));
    response.sendStatus(204);
  });

  return { list, create, update, remove };
}
