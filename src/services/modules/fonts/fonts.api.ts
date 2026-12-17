import type { FontItem } from '../../../types';
import { apiClient } from '../../api/clients/apiClient';
import { FONT_ENDPOINTS } from '../../api/endpoints/studioEndpoints';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface RegisterFontInput {
  name: string;
  languages: FontItem['languages'];
  file: File;
}

export async function fetchFonts(signal?: AbortSignal): Promise<FontItem[]> {
  const response = await apiClient.get<ApiResponse<FontItem[]>>(FONT_ENDPOINTS.BASE, { signal });
  return response.data.data;
}

export async function registerFont(input: RegisterFontInput, signal?: AbortSignal): Promise<FontItem> {
  const formData = new FormData();
  formData.append('name', input.name);
  formData.append('languages', JSON.stringify(input.languages));
  formData.append('fontFile', input.file);
  const response = await apiClient.post<ApiResponse<FontItem>>(FONT_ENDPOINTS.BASE, formData, { signal });
  return response.data.data;
}

export async function updateFont(
  id: string,
  changes: { name?: string; status?: FontItem['status'] },
  signal?: AbortSignal
): Promise<FontItem> {
  const response = await apiClient.patch<ApiResponse<FontItem>>(FONT_ENDPOINTS.BY_ID(id), changes, { signal });
  return response.data.data;
}

export async function deleteFont(id: string, signal?: AbortSignal): Promise<void> {
  await apiClient.delete(FONT_ENDPOINTS.BY_ID(id), { signal });
}
