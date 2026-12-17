import type { RequestHandler } from 'express';
import { AppError } from '../errors/AppError.ts';

export const notFoundMiddleware: RequestHandler = (request, _response, next) => {
  next(new AppError(`Route ${request.method} ${request.path} not found.`, 404));
};
