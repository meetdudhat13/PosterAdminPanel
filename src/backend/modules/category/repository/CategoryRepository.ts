import type { CategoryItem } from '../../../../types/index.ts';
import type { CategoryInput, CategoryUpdate } from '../dto/category.dto.ts';

export interface CategoryRepository {
  getAll(): Promise<CategoryItem[]>;
  create(input: CategoryInput): Promise<CategoryItem>;
  update(id: string, changes: CategoryUpdate): Promise<CategoryItem>;
  delete(id: string): Promise<void>;
}
