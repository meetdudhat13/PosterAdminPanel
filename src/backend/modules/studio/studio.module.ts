import type { Pool } from 'pg';
import { StudioService } from './service/StudioService.ts';
import { StudioRepositoryImpl } from './repository/Impl/StudioRepositoryImpl.ts';
import { createStudioController } from './controller/StudioController.ts';
import { createStudioRoutes } from './routes/studio.routes.ts';
import { createTemplateModule } from '../template/template.module.ts';
import type { TemplateService } from '../template/service/TemplateService.ts';
import type { ContentService } from '../content/service/ContentService.ts';
import type { AssetService } from '../asset/service/AssetService.ts';
import type { WeddingEventService } from '../wedding-event/service/WeddingEventService.ts';
import type { CategoryService } from '../category/service/CategoryService.ts';
import type { SettingsService } from '../settings/service/SettingsService.ts';

export function createStudioModule(
  pool: Pool,
  contentService: ContentService,
  assetService: AssetService,
  weddingEventService: WeddingEventService,
  categoryService: CategoryService,
  settingsService: SettingsService,
  templateService: TemplateService = createTemplateModule(pool).service
) {
  const repository = new StudioRepositoryImpl(pool);
  const service = new StudioService(
    repository,
    templateService,
    contentService,
    assetService,
    weddingEventService,
    categoryService,
    settingsService
  );
  const controller = createStudioController(service);

  return {
    routes: createStudioRoutes(controller),
  };
}
