import type { AssetItem } from '../../../types';
import { apiClient } from '../../api/clients/apiClient';
import { ASSET_ENDPOINTS } from '../../api/endpoints/studioEndpoints';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface RegisterAssetInput {
  name: string;
  category: AssetItem['category'];
  style: string;
  colorTag: string;
  artworkKey?: AssetItem['artworkKey'];
  previewBg: string;
  previewAccent: string;
  tags: string[];
  file: File;
}

function toFormData(input: Omit<RegisterAssetInput, 'file'> & { file: File }): FormData {
  const formData = new FormData();
  formData.append('name', input.name);
  formData.append('category', input.category);
  formData.append('style', input.style);
  formData.append('colorTag', input.colorTag);
  formData.append('previewBg', input.previewBg);
  formData.append('previewAccent', input.previewAccent);
  formData.append('tags', JSON.stringify(input.tags));
  if (input.artworkKey) formData.append('artworkKey', input.artworkKey);
  formData.append('assetFile', input.file);
  return formData;
}

export async function fetchAssets(signal?: AbortSignal): Promise<AssetItem[]> {
  const response = await apiClient.get<ApiResponse<AssetItem[]>>(ASSET_ENDPOINTS.BASE, { signal });
  return response.data.data;
}

export async function registerAsset(input: RegisterAssetInput, signal?: AbortSignal): Promise<AssetItem> {
  const response = await apiClient.post<ApiResponse<AssetItem>>(ASSET_ENDPOINTS.BASE, toFormData(input), { signal });
  return response.data.data;
}

export async function updateAsset(
  id: string,
  changes: Partial<Omit<AssetItem, 'id' | 'uploadedAt' | 'fileType' | 'dimensions' | 'fileSize' | 'fileUrl' | 'mimeType'>>
): Promise<AssetItem> {
  const response = await apiClient.patch<ApiResponse<AssetItem>>(ASSET_ENDPOINTS.BY_ID(id), changes);
  return response.data.data;
}

export async function replaceAssetFile(id: string, file: File): Promise<AssetItem> {
  const formData = new FormData();
  formData.append('assetFile', file);
  const response = await apiClient.put<ApiResponse<AssetItem>>(ASSET_ENDPOINTS.FILE(id), formData);
  return response.data.data;
}

export async function deleteAsset(id: string): Promise<void> {
  await apiClient.delete(ASSET_ENDPOINTS.BY_ID(id));
}

export async function deleteAssets(ids: string[]): Promise<void> {
  await apiClient.delete(ASSET_ENDPOINTS.BASE, { data: { ids } });
}
