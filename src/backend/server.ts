import { createApp } from './app.ts';
import { createApiRoutes } from './routes/index.ts';
import { initializeDatabase, pool } from './database/connection.ts';
import { env } from './config/env.ts';
import { logger } from './config/logger.config.ts';
import { createStudioModule } from './modules/studio/studio.module.ts';
import { createFontModule } from './modules/font/font.module.ts';
import { createContentModule } from './modules/content/content.module.ts';
import { createAssetModule } from './modules/asset/asset.module.ts';
import { createWeddingEventModule } from './modules/wedding-event/wedding-event.module.ts';
import { createCategoryModule } from './modules/category/category.module.ts';
import { createSettingsModule } from './modules/settings/settings.module.ts';
import { createTemplateModule } from './modules/template/template.module.ts';

await initializeDatabase();
const contentModule = createContentModule(pool);
const assetModule = createAssetModule(pool);
const weddingEventModule = createWeddingEventModule(pool);
const categoryModule = createCategoryModule(pool);
const settingsModule = createSettingsModule(pool);
const templateModule = createTemplateModule(pool);
const studioModule = createStudioModule(
  pool,
  contentModule.service,
  assetModule.service,
  weddingEventModule.service,
  categoryModule.service,
  settingsModule.service,
  templateModule.service
);
const fontModule = createFontModule(pool);
await fontModule.migrateLegacyFonts();
await contentModule.migrateLegacyContents();
const server = createApp(
  createApiRoutes(
    studioModule.routes,
    fontModule.routes,
    contentModule.routes,
    assetModule.routes,
    weddingEventModule.routes,
    categoryModule.routes,
    settingsModule.routes,
    templateModule.routes
  )
).listen(env.port, () => {
  logger.info({ port: env.port }, 'Backend listening');
});

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, 'Shutting down backend');
  server.close((error) => {
    if (error) {
      logger.error({ err: error }, 'HTTP server failed to close');
      process.exitCode = 1;
    }
    void pool.end().then(
      () => {
        process.exitCode = error ? 1 : 0;
      },
      (databaseError: unknown) => {
        logger.error({ err: databaseError }, 'Database pool failed to close');
        process.exitCode = 1;
      }
    );
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
