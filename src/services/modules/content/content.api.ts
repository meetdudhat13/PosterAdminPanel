import type { GujaratiContentItem } from '../../../types';
import { apiClient } from '../../api/clients/apiClient';
import { CONTENT_ENDPOINTS } from '../../api/endpoints/studioEndpoints';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export type ContentInput = Omit<GujaratiContentItem, 'id' | 'usageCount'>;
export type ContentUpdate = Partial<ContentInput>;

export async function fetchContents(signal?: AbortSignal): Promise<GujaratiContentItem[]> {
  const response = await apiClient.get<ApiResponse<GujaratiContentItem[]>>(CONTENT_ENDPOINTS.BASE, { signal });
  return response.data.data;
}

export async function createContent(input: ContentInput, signal?: AbortSignal): Promise<GujaratiContentItem> {
  const response = await apiClient.post<ApiResponse<GujaratiContentItem>>(CONTENT_ENDPOINTS.BASE, input, { signal });
  return response.data.data;
}

export async function updateContent(
  id: string,
  changes: ContentUpdate,
  signal?: AbortSignal
): Promise<GujaratiContentItem> {
  const response = await apiClient.patch<ApiResponse<GujaratiContentItem>>(
    CONTENT_ENDPOINTS.BY_ID(id),
    changes,
    { signal }
  );
  return response.data.data;
}

export async function deleteContent(id: string, signal?: AbortSignal): Promise<void> {
  await apiClient.delete(CONTENT_ENDPOINTS.BY_ID(id), { signal });
}
