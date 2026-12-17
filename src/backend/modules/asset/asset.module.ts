import type { Pool } from 'pg';
import { env } from '../../config/env.ts';
import { AssetService } from './service/AssetService.ts';
import { AssetRepositoryImpl } from './repository/Impl/AssetRepositoryImpl.ts';
import { LocalAssetStorage } from './repository/Impl/LocalAssetStorage.ts';
import { createAssetController } from './controller/AssetController.ts';
import { createAssetRoutes } from './routes/asset.routes.ts';

export function createAssetModule(pool: Pool, storageDirectory = env.assetStorageDir) {
  const repository = new AssetRepositoryImpl(pool);
  const storage = new LocalAssetStorage(storageDirectory);
  const service = new AssetService(repository, storage);
  const controller = createAssetController(service);
  return { routes: createAssetRoutes(controller), service };
}
