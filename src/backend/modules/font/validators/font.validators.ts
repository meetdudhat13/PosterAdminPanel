import type { RequestHandler } from 'express';
import { ValidationError } from '../../../common/errors/ValidationError.ts';
import { fontUploadSchema, updateFontSchema } from '../dto/font.dto.ts';

function issues(error: { issues: Array<{ path: PropertyKey[]; message: string }> }) {
  return error.issues.map((issue) => ({
    field: issue.path.map(String).join('.'),
    message: issue.message,
  }));
}

export const validateFontUpload: RequestHandler = (request, _response, next) => {
  let languages: unknown;
  try {
    languages = JSON.parse(String(request.body.languages ?? ''));
  } catch {
    next(new ValidationError('Invalid font upload.', [
      { field: 'languages', message: 'Languages must be a JSON array.' },
    ]));
    return;
  }

  const result = fontUploadSchema.safeParse({ name: request.body.name, languages });
  if (!result.success) {
    next(new ValidationError('Invalid font upload.', issues(result.error)));
    return;
  }
  request.body = result.data;
  next();
};

export const validateFontUpdate: RequestHandler = (request, _response, next) => {
  const result = updateFontSchema.safeParse(request.body);
  if (!result.success) {
    next(new ValidationError('Invalid font update.', issues(result.error)));
    return;
  }
  request.body = result.data;
  next();
};
