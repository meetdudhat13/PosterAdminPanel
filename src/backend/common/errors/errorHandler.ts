import type { ErrorRequestHandler } from 'express';
import { logger } from '../../config/logger.config.ts';
import { AppError } from './AppError.ts';
import { ValidationError } from './ValidationError.ts';

function getDatabaseStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined;
  const { code } = error;
  if (typeof code !== 'string') return undefined;
  if (code === '23505' || code === '23503') return 409;
  if (code === '22P02' || code === '23502') return 400;
  return undefined;
}

export const errorHandler: ErrorRequestHandler = (error: unknown, request, response, _next) => {
  const databaseStatus = getDatabaseStatusCode(error);
  const statusCode =
    error instanceof AppError
      ? error.statusCode
      : databaseStatus ?? (typeof error === 'object' && error !== null && 'status' in error && error.status === 400 ? 400 : 500);
  const message =
    error instanceof AppError
      ? error.message
      : statusCode === 400
        ? 'Invalid request.'
        : statusCode === 409
          ? 'The requested change conflicts with existing data.'
          : 'An unexpected server error occurred.';
  const validationErrors = error instanceof ValidationError ? error.errors : null;

  if (statusCode >= 500) {
    logger.error({ err: error, requestId: request.id, method: request.method, path: request.path }, 'Request failed');
  }

  response.status(statusCode).json({
    success: false,
    message,
    error: message,
    errors: validationErrors,
  });
};
