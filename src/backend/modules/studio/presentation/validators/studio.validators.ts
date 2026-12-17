import { z } from 'zod';
import { resourceChangesSchema, resourceNameSchema } from '../../domain/resources.ts';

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
