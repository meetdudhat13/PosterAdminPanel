import type { RequestHandler } from 'express';
import { z } from 'zod';
import { ValidationError } from '../../../common/errors/ValidationError.ts';
import {
  assetInputSchema,
  assetUpdateSchema,
} from '../dto/asset.dto.ts';

function validationIssues(error: { issues: Array<{ path: PropertyKey[]; message: string }> }) {
  return error.issues.map((issue) => ({
    field: issue.path.map(String).join('.'),
    message: issue.message,
  }));
}

function parseMultipartArray(value: unknown): unknown {
  if (value === undefined || value === '') return [];
  try {
    return JSON.parse(String(value)) as unknown;
  } catch {
    return value;
  }
}

export const validateAssetUpload: RequestHandler = (request, _response, next) => {
  const result = assetInputSchema.safeParse({
    ...request.body,
    tags: parseMultipartArray(request.body.tags),
  });
  if (!result.success) {
    next(new ValidationError('Invalid asset upload.', validationIssues(result.error)));
    return;
  }
  request.body = result.data;
  next();
};

export const validateAssetUpdate: RequestHandler = (request, _response, next) => {
  const result = assetUpdateSchema.safeParse(request.body);
  if (!result.success) {
    next(new ValidationError('Invalid asset update.', validationIssues(result.error)));
    return;
  }
  request.body = result.data;
  next();
};

export const assetIdSchema = z.object({ id: z.string().uuid() });
export const assetDeleteSchema = z.object({ ids: z.array(z.string().uuid()).min(1).max(100) });
