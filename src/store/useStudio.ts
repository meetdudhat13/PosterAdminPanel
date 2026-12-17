import { createContext, useContext } from 'react';
import type {
  ActivityLogItem,
  AssetItem,
  CanvasElement,
  CategoryItem,
  ExtractedElement,
  FontItem,
  GujaratiContentItem,
  KankotriTemplate,
  PdfExtractionRecord,
  RouteId,
  TeamUser,
  TemplatePage,
  ToastItem,
  WeddingEventItem,
} from '../types';
import type { RegisterAssetInput } from '../services/modules/assets/assets.api';

export interface ConfirmModalState {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}

export interface StudioSettings {
  studioName: string;
  defaultPageWidth: number;
  defaultPageHeight: number;
  exportDpi: '300' | '600';
  ocrEngine: 'Gujarati Hybrid OCR v2' | 'High-Accuracy Vision OCR';
  androidReleaseChannel: 'Production' | 'Beta Staging';
  autoSaveDrafts: boolean;
}

export interface StudioContextValue {
  route: RouteId;
  navigate: (next: RouteId) => void;
  globalSearch: string;
  setGlobalSearch: (val: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (val: boolean) => void;

  // Create template modal
  createModalOpen: boolean;
  setCreateModalOpen: (open: boolean) => void;

  // Preview template modal
  previewTemplate: KankotriTemplate | null;
  setPreviewTemplate: (tpl: KankotriTemplate | null) => void;

  // Templates
  templates: KankotriTemplate[];
  createBlankTemplate: (name?: string) => Promise<boolean>;
  openInBuilder: (templateId: string) => void;
  duplicateTemplate: (templateId: string) => Promise<void>;
  archiveTemplate: (templateId: string) => Promise<void>;
  deleteTemplate: (templateId: string) => Promise<void>;

  // Active Builder State
  activeTemplate: KankotriTemplate;
  activePageId: string;
  setActivePageId: (pageId: string) => void;
  selectedElementIds: string[];
  setSelectedElementIds: (ids: string[]) => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  updateActiveTemplateMeta: (patch: Partial<KankotriTemplate>) => void;
  updatePage: (pageId: string, patch: Partial<TemplatePage>, recordHistory?: boolean) => void;
  addPage: () => void;
  duplicatePage: (pageId: string) => void;
  deletePage: (pageId: string) => void;
  reorderPages: (fromIdx: number, toIdx: number) => void;
  addElementToActivePage: (el: Omit<CanvasElement, 'id'>) => string;
  updateElement: (elementId: string, patch: Partial<CanvasElement>, recordHistory?: boolean) => void;
  deleteElements: (elementIds: string[]) => void;
  duplicateElement: (elementId: string) => void;
  reorderElementLayer: (elementId: string, direction: 'up' | 'down' | 'top' | 'bottom' | number) => void;
  groupSelectedElements: () => void;
  saveBuilderDraft: () => Promise<void>;
  publishBuilderTemplate: () => Promise<void>;
  builderDirty: boolean;

  // PDF Import & Extraction
  extractionHistory: PdfExtractionRecord[];
  activePdfFile: { name: string; size: string; pageCount: number } | null;
  setActivePdfFile: (file: { name: string; size: string; pageCount: number } | null) => void;
  extractedElements: ExtractedElement[];
  setExtractedElements: React.Dispatch<React.SetStateAction<ExtractedElement[]>>;
  reconstructAndOpenInBuilder: (jobTitle: string, elements: ExtractedElement[]) => Promise<void>;
  openHistoryJobForReview: (job: PdfExtractionRecord) => void;

  // Resources
  assets: AssetItem[];
  addAsset: (asset: RegisterAssetInput) => Promise<void>;
  updateAsset: (id: string, patch: Partial<AssetItem>) => Promise<AssetItem>;
  replaceAssetFile: (id: string, file: File) => Promise<AssetItem>;
  deleteAssets: (ids: string[]) => Promise<void>;

  fonts: FontItem[];
  addFont: (font: { name: string; languages: FontItem['languages']; file: File }) => Promise<void>;
  toggleFontStatus: (id: string) => Promise<void>;
  deleteFont: (id: string) => Promise<void>;

  contents: GujaratiContentItem[];
  addContent: (item: Omit<GujaratiContentItem, 'id' | 'usageCount'>) => Promise<void>;
  updateContent: (id: string, patch: Partial<Omit<GujaratiContentItem, 'id' | 'usageCount'>>) => Promise<void>;
  duplicateContent: (id: string) => Promise<void>;
  deleteContent: (id: string) => Promise<void>;

  events: WeddingEventItem[];
  addEvent: (ev: Omit<WeddingEventItem, 'id' | 'order'>) => Promise<void>;
  updateEvent: (id: string, patch: Partial<Omit<WeddingEventItem, 'id' | 'order'>>) => Promise<void>;
  toggleEventActive: (id: string) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;

  categories: CategoryItem[];
  addCategory: (cat: Omit<CategoryItem, 'id' | 'templateCount'>) => Promise<void>;
  updateCategory: (id: string, patch: Partial<Omit<CategoryItem, 'id' | 'templateCount'>>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  users: TeamUser[];
  inviteUser: (name: string, email: string, role: TeamUser['role']) => void;
  updateUserRole: (id: string, role: TeamUser['role']) => void;

  activities: ActivityLogItem[];
  settings: StudioSettings;
  updateSettings: (patch: Partial<StudioSettings>) => Promise<void>;

  // Feedback & Confirmations
  toasts: ToastItem[];
  notify: (title: string, description?: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
  confirmModal: ConfirmModalState | null;
  askConfirm: (state: ConfirmModalState) => void;
  closeConfirm: () => void;
}

export const StudioContext = createContext<StudioContextValue | null>(null);

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used within StudioProvider');
  }
  return ctx;
}
