import type { RequestHandler } from 'express';
import { ValidationError } from '../../../../common/errors/ValidationError.ts';
import { resourceChangesSchema } from '../../domain/resources.ts';
import { templateChangesBodySchema } from '../../../template/presentation/validators/template.validators.ts';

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
