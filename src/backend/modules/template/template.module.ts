import type { Pool } from 'pg';
import { TemplateService } from './application/TemplateService.ts';
import { PostgresTemplateRepository } from './infrastructure/PostgresTemplateRepository.ts';

export function createTemplateModule(pool: Pool): TemplateService {
  return new TemplateService(new PostgresTemplateRepository(pool));
}
