import type { Pool } from 'pg';
import { createCategoryController } from './controller/CategoryController.ts';
import { CategoryRepositoryImpl } from './repository/Impl/CategoryRepositoryImpl.ts';
import { createCategoryRoutes } from './routes/category.routes.ts';
import { CategoryService } from './service/CategoryService.ts';

export function createCategoryModule(pool: Pool) {
  const repository = new CategoryRepositoryImpl(pool);
  const service = new CategoryService(repository);
  const controller = createCategoryController(service);
  return { routes: createCategoryRoutes(controller), service };
}
