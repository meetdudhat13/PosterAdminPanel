import type { RequestHandler } from 'express';
import { z } from 'zod';
import { ValidationError } from '../../../common/errors/ValidationError.ts';
import { resourceChangesSchema, resourceNameSchema } from '../dto/studio.dto.ts';
import { templateChangesBodySchema } from '../../template/validators/template.validators.ts';

export const studioResourceParamsSchema = z.object({
  resource: resourceNameSchema,
});

export const studioChangesBodySchema = resourceChangesSchema.superRefine(({ upsert }, context) => {
  const ids = new Set<string>();
  upsert.forEach((record, index) => {
    if (ids.has(record.id)) {
      context.addIssue({
        code: 'custom',
        path: ['upsert', index, 'id'],
        message: 'Duplicate id in resource payload.',
      });
    }
    ids.add(record.id);
  });
});

export const validateStudioChanges: RequestHandler = (request, _response, next) => {
  const schema =
    request.params.resource === 'templates' ? templateChangesBodySchema : resourceChangesSchema;
  const result = schema.safeParse(request.body);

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

  request.body = result.data;
  next();
};
