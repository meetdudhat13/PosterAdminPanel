import type { ActivityLogItem, AssetItem, CategoryItem, ExtractedElement, FontItem, GujaratiContentItem, KankotriTemplate, PdfExtractionRecord, TeamUser, WeddingEventItem } from '../../../types';
import { apiClient } from '../../api/clients/apiClient';
import { STUDIO_ENDPOINTS } from '../../api/endpoints/studioEndpoints';
import { fetchFonts } from '../fonts/fonts.api';
import { fetchContents } from '../content/content.api';
import { fetchAssets } from '../assets/assets.api';
import { fetchWeddingEvents } from '../wedding-events/wedding-events.api';
import { fetchCategories } from '../categories/categories.api';
import { fetchSettings } from '../settings/settings.api';
import type { StudioSettings } from '../../../store/useStudio';

export interface StudioData {
  templates: KankotriTemplate[];
  extractionHistory: PdfExtractionRecord[];
  extractedElements: ExtractedElement[];
  assets: AssetItem[];
  fonts: FontItem[];
  contents: GujaratiContentItem[];
  events: WeddingEventItem[];
  categories: CategoryItem[];
  users: TeamUser[];
  activities: ActivityLogItem[];
  settings: Array<StudioSettings & { id: string }>;
}

export async function fetchStudioData(signal?: AbortSignal): Promise<StudioData> {
  const [snapshot, fonts, contents, assets, events, categories, settings] = await Promise.all([
    apiClient.get<Omit<StudioData, 'fonts' | 'contents' | 'assets' | 'events' | 'categories' | 'settings'>>(STUDIO_ENDPOINTS.SNAPSHOT, { signal }),
    fetchFonts(signal),
    fetchContents(signal),
    fetchAssets(signal),
    fetchWeddingEvents(signal),
    fetchCategories(signal),
    fetchSettings(signal),
  ]);
  return { ...snapshot.data, fonts, contents, assets, events, categories, settings: [settings] };
}

export async function applyStudioResourceChanges(
  resource: keyof StudioData,
  changes: { upsert: Array<{ id: string }>; deleteIds: string[] },
  signal?: AbortSignal
): Promise<void> {
  await apiClient.patch<void>(STUDIO_ENDPOINTS.RESOURCE(resource), changes, { signal });
}
