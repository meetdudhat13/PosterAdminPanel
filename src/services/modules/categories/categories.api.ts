import type { CategoryItem } from '../../../types';
import { apiClient } from '../../api/clients/apiClient';
import { CATEGORY_ENDPOINTS } from '../../api/endpoints/studioEndpoints';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export type CategoryInput = Omit<CategoryItem, 'id' | 'templateCount'>;
export type CategoryChanges = Partial<Omit<CategoryItem, 'id' | 'templateCount'>>;

export async function fetchCategories(signal?: AbortSignal): Promise<CategoryItem[]> {
  const response = await apiClient.get<ApiResponse<CategoryItem[]>>(CATEGORY_ENDPOINTS.BASE, { signal });
  return response.data.data;
}

export async function createCategory(input: CategoryInput): Promise<CategoryItem> {
  const response = await apiClient.post<ApiResponse<CategoryItem>>(CATEGORY_ENDPOINTS.BASE, input);
  return response.data.data;
}

export async function updateCategory(id: string, changes: CategoryChanges): Promise<CategoryItem> {
  const response = await apiClient.patch<ApiResponse<CategoryItem>>(CATEGORY_ENDPOINTS.BY_ID(id), changes);
  return response.data.data;
}

export async function deleteCategory(id: string): Promise<void> {
  await apiClient.delete(CATEGORY_ENDPOINTS.BY_ID(id));
}
