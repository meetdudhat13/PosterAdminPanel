import type { Pool } from 'pg';
import { createTemplateController } from './controller/TemplateController.ts';
import { TemplateRepositoryImpl } from './repository/Impl/TemplateRepositoryImpl.ts';
import { createTemplateRoutes } from './routes/template.routes.ts';
import { TemplateService } from './service/TemplateService.ts';

export function createTemplateModule(pool: Pool) {
  const repository = new TemplateRepositoryImpl(pool);
  const service = new TemplateService(repository);
  const controller = createTemplateController(service);
  return {
    routes: createTemplateRoutes(controller),
    service,
  };
}
