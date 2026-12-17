import type { WeddingEventItem } from '../../../types';
import { apiClient } from '../../api/clients/apiClient';
import { WEDDING_EVENT_ENDPOINTS } from '../../api/endpoints/studioEndpoints';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export type WeddingEventInput = Omit<WeddingEventItem, 'id' | 'order'>;
export type WeddingEventChanges = Partial<Omit<WeddingEventItem, 'id' | 'order'>>;

export async function fetchWeddingEvents(signal?: AbortSignal): Promise<WeddingEventItem[]> {
  const response = await apiClient.get<ApiResponse<WeddingEventItem[]>>(
    WEDDING_EVENT_ENDPOINTS.BASE,
    { signal }
  );
  return response.data.data;
}

export async function createWeddingEvent(input: WeddingEventInput): Promise<WeddingEventItem> {
  const response = await apiClient.post<ApiResponse<WeddingEventItem>>(
    WEDDING_EVENT_ENDPOINTS.BASE,
    input
  );
  return response.data.data;
}

export async function updateWeddingEvent(
  id: string,
  changes: WeddingEventChanges
): Promise<WeddingEventItem> {
  const response = await apiClient.patch<ApiResponse<WeddingEventItem>>(
    WEDDING_EVENT_ENDPOINTS.BY_ID(id),
    changes
  );
  return response.data.data;
}

export async function deleteWeddingEvent(id: string): Promise<void> {
  await apiClient.delete(WEDDING_EVENT_ENDPOINTS.BY_ID(id));
}
