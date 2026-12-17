import cors from 'cors';
import { env } from './env.ts';

export const corsConfig: cors.CorsOptions = {
  origin: env.frontendUrl,
  methods: ['GET', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Request-Id'],
  exposedHeaders: ['X-Request-Id'],
};
