import { apiClient } from '../../api/clients/apiClient';
import { SETTINGS_ENDPOINTS } from '../../api/endpoints/studioEndpoints';
import type { StudioSettings } from '../../../store/useStudio';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface SettingsRecord extends StudioSettings {
  id: 'default';
}

export async function fetchSettings(signal?: AbortSignal): Promise<SettingsRecord> {
  const response = await apiClient.get<ApiResponse<SettingsRecord>>(SETTINGS_ENDPOINTS.BASE, { signal });
  return response.data.data;
}

export async function updateSettings(
  changes: Partial<StudioSettings>
): Promise<SettingsRecord> {
  const response = await apiClient.patch<ApiResponse<SettingsRecord>>(
    SETTINGS_ENDPOINTS.BASE,
    changes
  );
  return response.data.data;
}
