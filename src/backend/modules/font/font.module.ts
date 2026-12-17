import type { Pool } from 'pg';
import { env } from '../../config/env.ts';
import { FontService } from './service/FontService.ts';
import { LocalFontStorage } from './repository/Impl/LocalFontStorage.ts';
import { FontRepositoryImpl } from './repository/Impl/FontRepositoryImpl.ts';
import { createFontController } from './controller/FontController.ts';
import { createFontRoutes } from './routes/font.routes.ts';

export function createFontModule(pool: Pool, storageDirectory = env.fontStorageDir) {
  const repository = new FontRepositoryImpl(pool);
  const storage = new LocalFontStorage(storageDirectory);
  const service = new FontService(repository, storage);
  const controller = createFontController(service);
  return {
    routes: createFontRoutes(controller),
    migrateLegacyFonts: () => service.migrateLegacyFonts(),
  };
}
