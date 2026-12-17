import express, { type Router } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './common/errors/errorHandler.ts';
import { notFoundMiddleware } from './common/middleware/notFound.middleware.ts';
import { apiRateLimit } from './common/middleware/rateLimit.middleware.ts';
import { requestLogger } from './common/middleware/requestLogger.middleware.ts';
import { corsConfig } from './config/cors.config.ts';
import { LEGACY_API_PREFIX } from './constants/api.constants.ts';

export function createApp(apiRoutes: Router) {
  const app = express();
  app.use(requestLogger);
  app.use(helmet());
  app.use(cors(corsConfig));
  app.use(express.json({ limit: '10mb' }));
  app.use(LEGACY_API_PREFIX, apiRateLimit);
  app.use(apiRoutes);
  app.use(notFoundMiddleware);
  app.use(errorHandler);

  return app;
}
