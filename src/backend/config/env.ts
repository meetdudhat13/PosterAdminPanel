import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1),
  DATABASE_POOL_SIZE: z.coerce.number().int().positive().default(10),
  DATABASE_IDLE_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  DATABASE_CONNECTION_TIMEOUT_MS: z.coerce.number().int().positive().default(5_000),
  DATABASE_SSL: z.string().default('false').transform((value) => value === 'true'),
  PORT: z.coerce.number().int().positive().default(3001),
  FRONTEND_URL: z.string().url().optional(),
  CORS_ORIGIN: z.string().url().optional(),
  FONT_STORAGE_DIR: z.string().min(1).default('uploads/fonts'),
  ASSET_STORAGE_DIR: z.string().min(1).default('uploads/assets'),
});

const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
  const issues = parsedEnv.error.issues
    .map((issue) => `${issue.path.join('.') || 'environment'}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid backend environment: ${issues}`);
}

export const env = {
  nodeEnv: parsedEnv.data.NODE_ENV,
  databaseUrl: parsedEnv.data.DATABASE_URL,
  databasePoolSize: parsedEnv.data.DATABASE_POOL_SIZE,
  databaseIdleTimeoutMs: parsedEnv.data.DATABASE_IDLE_TIMEOUT_MS,
  databaseConnectionTimeoutMs: parsedEnv.data.DATABASE_CONNECTION_TIMEOUT_MS,
  databaseSsl: parsedEnv.data.DATABASE_SSL,
  port: parsedEnv.data.PORT,
  frontendUrl: parsedEnv.data.FRONTEND_URL ?? parsedEnv.data.CORS_ORIGIN ?? 'http://localhost:5173',
  fontStorageDir: parsedEnv.data.FONT_STORAGE_DIR,
  assetStorageDir: parsedEnv.data.ASSET_STORAGE_DIR,
};
