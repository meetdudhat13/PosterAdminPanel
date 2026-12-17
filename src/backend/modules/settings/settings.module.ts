import type { Pool } from 'pg';
import { createSettingsController } from './controller/SettingsController.ts';
import { SettingsRepositoryImpl } from './repository/Impl/SettingsRepositoryImpl.ts';
import { createSettingsRoutes } from './routes/settings.routes.ts';
import { SettingsService } from './service/SettingsService.ts';

export function createSettingsModule(pool: Pool) {
  const repository = new SettingsRepositoryImpl(pool);
  const service = new SettingsService(repository);
  const controller = createSettingsController(service);
  return { routes: createSettingsRoutes(controller), service };
}
