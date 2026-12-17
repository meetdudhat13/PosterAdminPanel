import type { RequestHandler } from 'express';
import type { z } from 'zod';
import { ValidationError } from '../errors/ValidationError.ts';

type RequestPart = 'body' | 'params' | 'query';

export function validateRequest(schema: z.ZodType, part: RequestPart): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request[part]);
    if (!result.success) {
      next(
        new ValidationError(
          'Invalid request.',
          result.error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          }))
        )
      );
      return;
    }

    Object.assign(request, { [part]: result.data });
    next();
  };
}
