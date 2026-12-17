import { useStudio, type StudioContextValue } from '../store/useStudio';

type StudioKeys = readonly (keyof StudioContextValue)[];

const createStudioHook = <Keys extends StudioKeys>(...keys: Keys) =>
  function useStudioSlice(): Pick<StudioContextValue, Keys[number]> {
    const studio = useStudio();
    return Object.fromEntries(keys.map((key) => [key, studio[key]])) as Pick<
      StudioContextValue,
      Keys[number]
    >;
  };

export const useAppShell = createStudioHook('route');
export const useSidebar = createStudioHook(
  'route',
  'navigate',
  'sidebarCollapsed',
  'setSidebarCollapsed',
  'extractionHistory',
  'users'
);
export const useTopbar = createStudioHook(
  'route',
  'navigate',
  'globalSearch',
  'setGlobalSearch',
  'activities',
  'canUndo',
  'canRedo',
  'undo',
  'redo',
  'activeTemplate',
  'setPreviewTemplate',
  'saveBuilderDraft',
  'publishBuilderTemplate',
  'builderDirty',
  'users'
);
export const useBreadcrumbs = createStudioHook('route', 'navigate', 'activeTemplate');
export const useDashboard = createStudioHook(
  'templates',
  'assets',
  'extractionHistory',
  'activities',
  'categories',
  'navigate',
  'setCreateModalOpen',
  'openInBuilder',
  'setPreviewTemplate'
);
export const useTemplatesScreen = createStudioHook(
  'templates',
  'globalSearch',
  'navigate',
  'setCreateModalOpen',
  'openInBuilder',
  'setPreviewTemplate',
  'duplicateTemplate',
  'archiveTemplate',
  'deleteTemplate',
  'askConfirm',
  'users'
);
export const useTemplateBuilderScreen = createStudioHook(
  'activeTemplate',
  'activePageId',
  'selectedElementIds',
  'setSelectedElementIds',
  'addElementToActivePage',
  'updateElement',
  'deleteElements',
  'duplicateElement',
  'undo',
  'redo'
);
export const useBuilderLeftPanel = createStudioHook(
  'activePageId',
  'activeTemplate',
  'addElementToActivePage',
  'updatePage',
  'assets',
  'events',
  'templates',
  'openInBuilder',
  'notify'
);
export const useBuilderBottomBar = createStudioHook(
  'activeTemplate',
  'activePageId',
  'setActivePageId',
  'setSelectedElementIds',
  'addPage',
  'duplicatePage',
  'deletePage',
  'reorderPages'
);
export const useBuilderRightPanel = createStudioHook(
  'activeTemplate',
  'activePageId',
  'selectedElementIds',
  'setSelectedElementIds',
  'updateActiveTemplateMeta',
  'updatePage',
  'updateElement',
  'deleteElements',
  'duplicateElement',
  'reorderElementLayer',
  'groupSelectedElements',
  'assets',
  'fonts',
  'contents',
  'settings',
  'updateSettings'
);
export const usePdfImportScreen = createStudioHook(
  'activePdfFile',
  'setActivePdfFile',
  'extractionHistory',
  'extractedElements',
  'setExtractedElements',
  'reconstructAndOpenInBuilder',
  'notify'
);
export const useExtractionHistoryScreen = createStudioHook(
  'extractionHistory',
  'navigate',
  'openHistoryJobForReview',
  'openInBuilder'
);
export const useAssetLibraryScreen = createStudioHook(
  'assets',
  'addAsset',
  'updateAsset',
  'replaceAssetFile',
  'deleteAssets',
  'askConfirm',
  'notify',
  'globalSearch'
);
export const useFontLibraryScreen = createStudioHook(
  'fonts',
  'addFont',
  'toggleFontStatus',
  'deleteFont',
  'askConfirm',
  'notify'
);
export const useContentLibraryScreen = createStudioHook(
  'contents',
  'addContent',
  'updateContent',
  'duplicateContent',
  'deleteContent',
  'askConfirm',
  'notify',
  'globalSearch'
);
export const useWeddingEventsScreen = createStudioHook(
  'events',
  'addEvent',
  'updateEvent',
  'toggleEventActive',
  'deleteEvent',
  'askConfirm',
  'notify'
);
export const useCategoriesScreen = createStudioHook(
  'categories',
  'addCategory',
  'updateCategory',
  'deleteCategory',
  'askConfirm',
  'notify'
);
export const useUsersScreen = createStudioHook('users', 'inviteUser', 'updateUserRole');
export const useAnalyticsScreen = createStudioHook('templates', 'extractionHistory');
export const useSettingsScreen = createStudioHook('settings', 'updateSettings', 'notify');
export const useCreateTemplateModal = createStudioHook(
  'createModalOpen',
  'setCreateModalOpen',
  'createBlankTemplate',
  'navigate'
);
export const useTemplatePreviewModal = createStudioHook(
  'previewTemplate',
  'setPreviewTemplate',
  'openInBuilder'
);
export const useToastContainer = createStudioHook(
  'toasts',
  'dismissToast',
  'confirmModal',
  'closeConfirm'
);
export const useFontFaceStyles = createStudioHook('fonts');
