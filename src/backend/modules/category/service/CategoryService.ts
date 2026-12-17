import type { CategoryItem } from '../../../../types/index.ts';
import type { CategoryInput, CategoryUpdate } from '../dto/category.dto.ts';
import type { CategoryRepository } from '../repository/CategoryRepository.ts';

export class CategoryService {
  private readonly repository: CategoryRepository;

  constructor(repository: CategoryRepository) {
    this.repository = repository;
  }

  getAll(): Promise<CategoryItem[]> {
    return this.repository.getAll();
  }

  create(input: CategoryInput): Promise<CategoryItem> {
    return this.repository.create(input);
  }

  update(id: string, changes: CategoryUpdate): Promise<CategoryItem> {
    return this.repository.update(id, changes);
  }

  delete(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
