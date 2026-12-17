import type { Pool } from 'pg';
import { ContentService } from './service/ContentService.ts';
import { ContentRepositoryImpl } from './repository/Impl/ContentRepositoryImpl.ts';
import { createContentController } from './controller/ContentController.ts';
import { createContentRoutes } from './routes/content.routes.ts';

export function createContentModule(pool: Pool) {
  const repository = new ContentRepositoryImpl(pool);
  const service = new ContentService(repository);
  const controller = createContentController(service);
  return {
    routes: createContentRoutes(controller),
    service,
    migrateLegacyContents: () => repository.migrateLegacyContents(),
  };
}
