import type { Pool } from 'pg';
import { WeddingEventService } from './service/WeddingEventService.ts';
import { WeddingEventRepositoryImpl } from './repository/Impl/WeddingEventRepositoryImpl.ts';
import { createWeddingEventController } from './controller/WeddingEventController.ts';
import { createWeddingEventRoutes } from './routes/wedding-event.routes.ts';

export function createWeddingEventModule(pool: Pool) {
  const repository = new WeddingEventRepositoryImpl(pool);
  const service = new WeddingEventService(repository);
  const controller = createWeddingEventController(service);
  return { routes: createWeddingEventRoutes(controller), service };
}
