import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { StudioContext, type ConfirmModalState, type StudioSettings } from './useStudio';
import { applyStudioResourceChanges, fetchStudioData, type StudioData } from '../services/studioApi';
import {
  deleteFont as deleteFontRequest,
  registerFont,
  updateFont,
} from '../services/modules/fonts/fonts.api';
import {
  createContent as createContentRequest,
  deleteContent as deleteContentRequest,
  updateContent as updateContentRequest,
} from '../services/modules/content/content.api';
import {
  deleteAssets as deleteAssetsRequest,
  registerAsset,
  replaceAssetFile as replaceAssetFileRequest,
  updateAsset as updateAssetRequest,
  type RegisterAssetInput,
} from '../services/modules/assets/assets.api';
import {
  createWeddingEvent as createWeddingEventRequest,
  deleteWeddingEvent as deleteWeddingEventRequest,
  updateWeddingEvent as updateWeddingEventRequest,
} from '../services/modules/wedding-events/wedding-events.api';
import {
  createCategory as createCategoryRequest,
  deleteCategory as deleteCategoryRequest,
  updateCategory as updateCategoryRequest,
} from '../services/modules/categories/categories.api';
import { updateSettings as updateSettingsRequest } from '../services/modules/settings/settings.api';

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;

const formatNow = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
};

const deepCloneTemplate = (tpl: KankotriTemplate): KankotriTemplate =>
  JSON.parse(JSON.stringify(tpl)) as KankotriTemplate;

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RouteId>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<KankotriTemplate | null>(null);

  const [templates, setTemplates] = useState<KankotriTemplate[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<KankotriTemplate>({
    id: '',
    name: '',
    category: '',
    style: 'Traditional',
    language: 'Gujarati',
    status: 'Draft',
    tier: 'Free',
    updatedAt: '',
    createdAt: '',
    usageCount: 0,
    author: '',
    sourceType: 'Scratch',
    tags: [],
    pages: [],
  });
  const [activePageId, setActivePageId] = useState<string>('');
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [builderDirty, setBuilderDirty] = useState(false);

  const [pastHistory, setPastHistory] = useState<KankotriTemplate[]>([]);
  const [futureHistory, setFutureHistory] = useState<KankotriTemplate[]>([]);

  const [extractionHistory, setExtractionHistory] = useState<PdfExtractionRecord[]>([]);
  const [activePdfFile, setActivePdfFile] = useState<{ name: string; size: string; pageCount: number } | null>(null);
  const [extractedElements, setExtractedElements] = useState<ExtractedElement[]>([]);

  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [fonts, setFonts] = useState<FontItem[]>([]);
  const [contents, setContents] = useState<GujaratiContentItem[]>([]);
  const [events, setEvents] = useState<WeddingEventItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [activities, setActivities] = useState<ActivityLogItem[]>([]);
  const [settings, setSettings] = useState<StudioSettings>({
    studioName: '',
    defaultPageWidth: 0,
    defaultPageHeight: 0,
    exportDpi: '300',
    ocrEngine: 'Gujarati Hybrid OCR v2',
    androidReleaseChannel: 'Production',
    autoSaveDrafts: false,
  });
  const [isHydrated, setIsHydrated] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
  const toastTimers = useRef<Record<string, number>>({});
  const syncedDataRef = useRef<Partial<Record<keyof StudioData, Map<string, string>>>>({});
  const writeQueuesRef = useRef<Partial<Record<keyof StudioData, Promise<void>>>>({});

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (toastTimers.current[id]) {
      window.clearTimeout(toastTimers.current[id]);
      delete toastTimers.current[id];
    }
  }, []);

  const notify = useCallback(
    (title: string, description?: string, variant: ToastItem['variant'] = 'success') => {
      const id = uid('toast');
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      toastTimers.current[id] = window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const persistTemplateChanges = useCallback(
    async (upsert: KankotriTemplate[], deleteIds: string[] = []): Promise<boolean> => {
      try {
        await applyStudioResourceChanges('templates', { upsert, deleteIds });
        return true;
      } catch (error) {
        notify(
          'Database save failed',
          error instanceof Error ? error.message : 'Unable to save templates.',
          'error'
        );
        return false;
      }
    },
    [notify]
  );

  const logActivity = useCallback((action: ActivityLogItem['action'], target: string) => {
    setActivities((prev) => [
      {
        id: uid('act'),
        action,
        target,
        actor: users.find((user) => user.status === 'Active')?.name ?? '',
        timestamp: 'Just now',
      },
      ...prev.slice(0, 14),
    ]);
  }, [users]);

  useEffect(() => {
    let cancelled = false;
    fetchStudioData().then(
      (data) => {
        if (cancelled) return;
        setTemplates(data.templates);
        setExtractionHistory(data.extractionHistory);
        setExtractedElements(data.extractedElements);
        setAssets(data.assets);
        setFonts(data.fonts);
        setContents(data.contents);
        setEvents(data.events);
        setCategories(data.categories);
        setUsers(data.users);
        setActivities(data.activities);
        const savedSettings = data.settings[0];
        if (!savedSettings) {
          setLoadError('Studio settings are missing from the database.');
          return;
        }
        setSettings({
          studioName: savedSettings.studioName,
          defaultPageWidth: savedSettings.defaultPageWidth,
          defaultPageHeight: savedSettings.defaultPageHeight,
          exportDpi: savedSettings.exportDpi,
          ocrEngine: savedSettings.ocrEngine,
          androidReleaseChannel: savedSettings.androidReleaseChannel,
          autoSaveDrafts: savedSettings.autoSaveDrafts,
        });
        const firstTemplate = data.templates[0];
        if (firstTemplate) {
          setActiveTemplate(deepCloneTemplate(firstTemplate));
          setActivePageId(firstTemplate.pages[0]?.id ?? '');
        }
        setIsHydrated(true);
      },
      (error: unknown) => {
        if (cancelled) return;
        setLoadError(error instanceof Error ? error.message : 'Unable to load studio data.');
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    const snapshot: StudioData = {
      templates,
      extractionHistory,
      extractedElements,
      assets,
      fonts,
      contents,
      events,
      categories,
      users,
      activities,
      settings: [{ id: 'default', ...settings }],
    };

    for (const resource of (Object.keys(snapshot) as Array<keyof StudioData>).filter(
      (key) =>
        key !== 'templates' &&
        key !== 'fonts' &&
        key !== 'contents' &&
        key !== 'assets' &&
        key !== 'events' &&
        key !== 'categories' &&
        key !== 'settings'
    )) {
      const previous = syncedDataRef.current[resource];
      const currentItems = snapshot[resource] as Array<{ id: string }>;
      if (previous === undefined) {
        syncedDataRef.current[resource] = new Map(
          currentItems.map((record) => [record.id, JSON.stringify(record)])
        );
        continue;
      }

      const previousWrite = writeQueuesRef.current[resource] ?? Promise.resolve();
      writeQueuesRef.current[resource] = previousWrite
        .then(async () => {
          const persisted = syncedDataRef.current[resource] ?? new Map<string, string>();
          const next = new Map(currentItems.map((record) => [record.id, JSON.stringify(record)]));
          const upsert = currentItems.filter((record) => persisted.get(record.id) !== JSON.stringify(record));
          const deleteIds = [...persisted.keys()].filter((id) => !next.has(id));
          if (upsert.length === 0 && deleteIds.length === 0) return;
          await applyStudioResourceChanges(resource, { upsert, deleteIds });
          syncedDataRef.current[resource] = next;
        })
        .catch((error: unknown) => {
          notify(
            'Database save failed',
            error instanceof Error ? error.message : `Unable to save ${resource}.`,
            'error'
          );
        });
    }
  }, [
    isHydrated,
    templates,
    extractionHistory,
    extractedElements,
    assets,
    fonts,
    contents,
    events,
    categories,
    users,
    activities,
    settings,
    notify,
  ]);

  const navigate = useCallback((next: RouteId) => {
    setRoute(next);
  }, []);

  const pushBuilderMutation = useCallback(
    (mutator: (draft: KankotriTemplate) => KankotriTemplate, recordHistory = true) => {
      setActiveTemplate((prev) => {
        if (recordHistory) {
          setPastHistory((h) => [...h.slice(-29), deepCloneTemplate(prev)]);
          setFutureHistory([]);
        }
        const next = mutator(deepCloneTemplate(prev));
        return next;
      });
      setBuilderDirty(true);
    },
    []
  );

  const undo = useCallback(() => {
    setPastHistory((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setActiveTemplate((current) => {
        setFutureHistory((f) => [deepCloneTemplate(current), ...f.slice(0, 29)]);
        return deepCloneTemplate(previous);
      });
      setSelectedElementIds([]);
      setBuilderDirty(true);
      return prevPast.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFutureHistory((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setActiveTemplate((current) => {
        setPastHistory((p) => [...p.slice(-29), deepCloneTemplate(current)]);
        return deepCloneTemplate(next);
      });
      setSelectedElementIds([]);
      setBuilderDirty(true);
      return prevFuture.slice(1);
    });
  }, []);

  const loadTemplateIntoBuilder = useCallback((tpl: KankotriTemplate) => {
    const cloned = deepCloneTemplate(tpl);
    setActiveTemplate(cloned);
    setActivePageId(cloned.pages[0]?.id ?? '');
    setSelectedElementIds([]);
    setPastHistory([]);
    setFutureHistory([]);
    setBuilderDirty(false);
    setRoute('builder');
  }, []);

  const openInBuilder = useCallback(
    (templateId: string) => {
      const found = templates.find((t) => t.id === templateId);
      if (!found) return;
      loadTemplateIntoBuilder(found);
    },
    [loadTemplateIntoBuilder, templates]
  );

  const createBlankTemplate = useCallback(
    async (customName?: string): Promise<boolean> => {
      const newPageId = uid('pg');
      const sourceTemplate = templates[0];
      const sourcePage = sourceTemplate?.pages[0];
      const blank: KankotriTemplate = {
        id: uid('tpl'),
        name: customName?.trim() || 'Untitled Gujarati Kankotri',
        category: categories[0]?.name ?? '',
        style: sourceTemplate?.style ?? 'Traditional',
        language: sourceTemplate?.language ?? 'Gujarati',
        status: 'Draft',
        tier: 'Free',
        updatedAt: formatNow(),
        createdAt: formatNow().slice(0, 10),
        usageCount: 0,
        author: users.find((user) => user.status === 'Active')?.name ?? '',
        sourceType: 'Scratch',
        tags: [],
        pages: [
          {
            id: newPageId,
            name: 'Page 1',
            width: settings.defaultPageWidth,
            height: settings.defaultPageHeight,
            backgroundColor: sourcePage?.backgroundColor ?? '#FFFFFF',
            backgroundPattern: sourcePage?.backgroundPattern ?? 'none',
            elements: [],
          },
        ],
      };
      if (!(await persistTemplateChanges([blank]))) return false;
      setTemplates((prev) => [blank, ...prev]);
      logActivity('Template Created', blank.name);
      loadTemplateIntoBuilder(blank);
      setCreateModalOpen(false);
      notify('Blank template created', `"${blank.name}" opened in Template Builder.`);
      return true;
    },
    [
      categories,
      loadTemplateIntoBuilder,
      logActivity,
      notify,
      persistTemplateChanges,
      settings.defaultPageHeight,
      settings.defaultPageWidth,
      templates,
      users,
    ]
  );

  const duplicateTemplate = useCallback(
    async (templateId: string) => {
      const orig = templates.find((t) => t.id === templateId);
      if (!orig) return;
      const copy = deepCloneTemplate(orig);
      copy.id = uid('tpl');
      copy.name = `${orig.name} (Copy)`;
      copy.status = 'Draft';
      copy.usageCount = 0;
      copy.updatedAt = formatNow();
      if (!(await persistTemplateChanges([copy]))) return;
      setTemplates((prev) => [copy, ...prev]);
      logActivity('Template Created', copy.name);
      notify('Template duplicated', `Created draft "${copy.name}".`);
    },
    [logActivity, notify, persistTemplateChanges, templates]
  );

  const archiveTemplate = useCallback(
    async (templateId: string) => {
      const target = templates.find((template) => template.id === templateId);
      if (!target) return;
      const updated = {
        ...target,
        status: target.status === 'Archived' ? 'Draft' as const : 'Archived' as const,
        updatedAt: formatNow(),
      };
      if (!(await persistTemplateChanges([updated]))) return;
      setTemplates((prev) =>
        prev.map((template) => (template.id === templateId ? updated : template))
      );
      notify('Template status updated', undefined, 'info');
    },
    [notify, persistTemplateChanges, templates]
  );

  const deleteTemplate = useCallback(
    async (templateId: string) => {
      const target = templates.find((t) => t.id === templateId);
      if (!target || !(await persistTemplateChanges([], [templateId]))) return;
      setTemplates((prev) => prev.filter((t) => t.id !== templateId));
      notify('Template deleted', target ? `"${target.name}" was removed.` : undefined, 'info');
    },
    [notify, persistTemplateChanges, templates]
  );

  const updateActiveTemplateMeta = useCallback(
    (patch: Partial<KankotriTemplate>) => {
      pushBuilderMutation((draft) => ({ ...draft, ...patch }), true);
    },
    [pushBuilderMutation]
  );

  const updatePage = useCallback(
    (pageId: string, patch: Partial<TemplatePage>, recordHistory = true) => {
      pushBuilderMutation(
        (draft) => ({
          ...draft,
          pages: draft.pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p)),
        }),
        recordHistory
      );
    },
    [pushBuilderMutation]
  );

  const addPage = useCallback(() => {
    const newId = uid('pg');
    pushBuilderMutation((draft) => ({
      ...draft,
      pages: [
        ...draft.pages,
        {
          id: newId,
          name: `Page ${draft.pages.length + 1}`,
          width: draft.pages[0]?.width ?? 420,
          height: draft.pages[0]?.height ?? 594,
          backgroundColor: draft.pages[0]?.backgroundColor ?? '#FFFDF7',
          backgroundPattern: 'none',
          elements: [],
        },
      ],
    }));
    setActivePageId(newId);
    notify('Page added', 'New blank page appended to invitation.');
  }, [notify, pushBuilderMutation]);

  const duplicatePage = useCallback(
    (pageId: string) => {
      const newId = uid('pg');
      pushBuilderMutation((draft) => {
        const idx = draft.pages.findIndex((p) => p.id === pageId);
        if (idx === -1) return draft;
        const source = draft.pages[idx];
        const copy: TemplatePage = {
          ...JSON.parse(JSON.stringify(source)),
          id: newId,
          name: `${source.name} (Copy)`,
          elements: source.elements.map((el) => ({ ...el, id: uid('el') })),
        };
        const nextPages = [...draft.pages];
        nextPages.splice(idx + 1, 0, copy);
        return { ...draft, pages: nextPages };
      });
      setActivePageId(newId);
      notify('Page duplicated');
    },
    [notify, pushBuilderMutation]
  );

  const deletePage = useCallback(
    (pageId: string) => {
      if (activeTemplate.pages.length <= 1) {
        notify('Cannot delete only page', 'An invitation must have at least one page.', 'warning');
        return;
      }
      const remaining = activeTemplate.pages.filter((p) => p.id !== pageId);
      pushBuilderMutation((draft) => ({
        ...draft,
        pages: draft.pages.filter((p) => p.id !== pageId),
      }));
      if (activePageId === pageId && remaining[0]) {
        setActivePageId(remaining[0].id);
      }
      setSelectedElementIds([]);
      notify('Page removed', undefined, 'info');
    },
    [activePageId, activeTemplate.pages, notify, pushBuilderMutation]
  );

  const reorderPages = useCallback(
    (fromIdx: number, toIdx: number) => {
      if (fromIdx === toIdx) return;
      pushBuilderMutation((draft) => {
        const next = [...draft.pages];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return { ...draft, pages: next };
      });
    },
    [pushBuilderMutation]
  );

  const addElementToActivePage = useCallback(
    (el: Omit<CanvasElement, 'id'>) => {
      const id = uid('el');
      pushBuilderMutation((draft) => ({
        ...draft,
        pages: draft.pages.map((p) =>
          p.id === activePageId ? { ...p, elements: [...p.elements, { ...el, id }] } : p
        ),
      }));
      setSelectedElementIds([id]);
      return id;
    },
    [activePageId, pushBuilderMutation]
  );

  const updateElement = useCallback(
    (elementId: string, patch: Partial<CanvasElement>, recordHistory = true) => {
      pushBuilderMutation(
        (draft) => ({
          ...draft,
          pages: draft.pages.map((p) =>
            p.id === activePageId
              ? {
                  ...p,
                  elements: p.elements.map((el) => (el.id === elementId ? { ...el, ...patch } : el)),
                }
              : p
          ),
        }),
        recordHistory
      );
    },
    [activePageId, pushBuilderMutation]
  );

  const deleteElements = useCallback(
    (elementIds: string[]) => {
      if (elementIds.length === 0) return;
      const setIds = new Set(elementIds);
      pushBuilderMutation((draft) => ({
        ...draft,
        pages: draft.pages.map((p) =>
          p.id === activePageId
            ? { ...p, elements: p.elements.filter((el) => !setIds.has(el.id)) }
            : p
        ),
      }));
      setSelectedElementIds([]);
    },
    [activePageId, pushBuilderMutation]
  );

  const duplicateElement = useCallback(
    (elementId: string) => {
      const page = activeTemplate.pages.find((p) => p.id === activePageId);
      const source = page?.elements.find((e) => e.id === elementId);
      if (!source) return;
      const newId = uid('el');
      pushBuilderMutation((draft) => ({
        ...draft,
        pages: draft.pages.map((p) =>
          p.id === activePageId
            ? {
                ...p,
                elements: [
                  ...p.elements,
                  {
                    ...JSON.parse(JSON.stringify(source)),
                    id: newId,
                    name: `${source.name} Copy`,
                    x: Math.min(source.x + 16, p.width - 24),
                    y: Math.min(source.y + 16, p.height - 24),
                  },
                ],
              }
            : p
        ),
      }));
      setSelectedElementIds([newId]);
    },
    [activePageId, activeTemplate.pages, pushBuilderMutation]
  );

  const reorderElementLayer = useCallback(
    (elementId: string, direction: 'up' | 'down' | 'top' | 'bottom' | number) => {
      pushBuilderMutation((draft) => ({
        ...draft,
        pages: draft.pages.map((p) => {
          if (p.id !== activePageId) return p;
          const idx = p.elements.findIndex((e) => e.id === elementId);
          if (idx === -1) return p;
          const next = [...p.elements];
          let targetIdx = idx;
          if (typeof direction === 'number') {
            targetIdx = Math.max(0, Math.min(next.length - 1, direction));
          } else if (direction === 'up') {
            targetIdx = Math.min(next.length - 1, idx + 1);
          } else if (direction === 'down') {
            targetIdx = Math.max(0, idx - 1);
          } else if (direction === 'top') {
            targetIdx = next.length - 1;
          } else if (direction === 'bottom') {
            targetIdx = 0;
          }
          const [item] = next.splice(idx, 1);
          next.splice(targetIdx, 0, item);
          return { ...p, elements: next };
        }),
      }));
    },
    [activePageId, pushBuilderMutation]
  );

  const groupSelectedElements = useCallback(() => {
    if (selectedElementIds.length < 2) return;
    const groupId = uid('grp');
    const selected = new Set(selectedElementIds);
    pushBuilderMutation((draft) => ({
      ...draft,
      pages: draft.pages.map((p) =>
        p.id === activePageId
          ? {
              ...p,
              elements: p.elements.map((el) => (selected.has(el.id) ? { ...el, groupId } : el)),
            }
          : p
      ),
    }));
    notify('Elements grouped', `${selectedElementIds.length} layers linked into group.`);
  }, [activePageId, notify, pushBuilderMutation, selectedElementIds]);

  const saveBuilderDraft = useCallback(async () => {
    const updated: KankotriTemplate = {
      ...deepCloneTemplate(activeTemplate),
      status: 'Draft',
      updatedAt: formatNow(),
    };
    if (!(await persistTemplateChanges([updated]))) return;
    setTemplates((prev) => {
      const exists = prev.some((t) => t.id === updated.id);
      return exists ? prev.map((t) => (t.id === updated.id ? updated : t)) : [updated, ...prev];
    });
    setActiveTemplate(updated);
    setBuilderDirty(false);
    logActivity('Template Updated', updated.name);
    notify('Draft saved', `"${updated.name}" saved.`);
  }, [activeTemplate, logActivity, notify, persistTemplateChanges]);

  const publishBuilderTemplate = useCallback(async () => {
    const published: KankotriTemplate = {
      ...deepCloneTemplate(activeTemplate),
      status: 'Published',
      updatedAt: formatNow(),
    };
    if (!(await persistTemplateChanges([published]))) return;
    setTemplates((prev) => {
      const exists = prev.some((t) => t.id === published.id);
      return exists ? prev.map((t) => (t.id === published.id ? published : t)) : [published, ...prev];
    });
    setActiveTemplate(published);
    setBuilderDirty(false);
    logActivity('Template Published', published.name);
    notify('Template published', `"${published.name}" is now live for Festival Poster Maker Android.`);
  }, [activeTemplate, logActivity, notify, persistTemplateChanges]);

  const reconstructAndOpenInBuilder = useCallback(
    async (jobTitle: string, elements: ExtractedElement[]) => {
      const pageNumbers = Array.from(new Set(elements.map((e) => e.pageNumber))).sort((a, b) => a - b);
      const pages: TemplatePage[] = (pageNumbers.length > 0 ? pageNumbers : [1]).map((pageNum) => {
        const pageItems = elements.filter((e) => e.pageNumber === pageNum);
        const bgItem = pageItems.find((e) => e.isBackground || e.category === 'backgrounds');
        const canvasEls: CanvasElement[] = pageItems
          .filter((e) => e.id !== bgItem?.id)
          .map((e) => ({
            id: uid('el'),
            name: e.name,
            type: e.targetType,
            x: e.x,
            y: e.y,
            width: e.width,
            height: e.height,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            groupId: e.groupId,
            text: e.text,
            fontFamily: e.fontFamily ?? 'Noto Sans Gujarati',
            fontSize: e.fontSize ?? 15,
            fontWeight: 600,
            color: e.color ?? '#252333',
            textAlign: 'center',
            lineHeight: 1.45,
            fill: e.fill,
            stroke: e.stroke,
            artworkKey: e.artworkKey,
            tintColor: '#D1A65A',
            extractionSource: e.method,
            confidence: e.confidence,
          }));

        return {
          id: uid('pg'),
          name: `Extracted Page ${pageNum}`,
          width: 420,
          height: 594,
          backgroundColor: bgItem?.fill ?? '#FFFBF2',
          backgroundPattern: 'parchment',
          elements: canvasEls,
        };
      });

      const cleanTitle = jobTitle.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
      const newTpl: KankotriTemplate = {
        id: uid('tpl'),
        name: cleanTitle || 'Reconstructed Kankotri',
        category: 'Traditional',
        style: 'Traditional',
        language: 'Gujarati',
        status: 'Draft',
        tier: 'Premium',
        updatedAt: formatNow(),
        createdAt: formatNow().slice(0, 10),
        usageCount: 0,
        author: users.find((user) => user.status === 'Active')?.name ?? '',
        sourceType: 'PDF Import',
        tags: ['PDF Reconstructed', 'Gujarati'],
        pages,
      };

      if (!(await persistTemplateChanges([newTpl]))) return;
      setTemplates((prev) => [newTpl, ...prev]);
      setExtractionHistory((prev) => [
        {
          id: uid('job'),
          fileName: jobTitle,
          fileSize: activePdfFile?.size ?? '4.8 MB',
          pageCount: pages.length,
          uploadedAt: formatNow(),
          status: 'Reconstructed',
          extractedCount: elements.length,
          ocrCount: elements.filter((e) => e.method === 'ocr').length,
          unknownCount: elements.filter((e) => e.category === 'unknown').length,
          reconstructedTemplateId: newTpl.id,
        },
        ...prev,
      ]);
      logActivity('PDF Imported', `${jobTitle} → ${newTpl.name}`);
      loadTemplateIntoBuilder(newTpl);
      notify('Reconstructed in Template Builder', `${elements.length} PDF elements converted to editable layers.`);
    },
    [activePdfFile?.size, loadTemplateIntoBuilder, logActivity, notify, persistTemplateChanges, users]
  );

  const openHistoryJobForReview = useCallback((job: PdfExtractionRecord) => {
    setActivePdfFile({ name: job.fileName, size: job.fileSize, pageCount: job.pageCount });
    setRoute('pdf-import');
  }, []);

  // Assets
  const addAsset = useCallback(
    async (asset: RegisterAssetInput) => {
      const savedAsset = await registerAsset(asset);
      setAssets((prev) => [savedAsset, ...prev]);
      logActivity('Asset Uploaded', savedAsset.name);
    },
    [logActivity]
  );

  const updateAsset = useCallback(
    async (id: string, patch: Partial<AssetItem>) => {
      const savedAsset = await updateAssetRequest(id, patch);
      setAssets((prev) => prev.map((a) => (a.id === id ? savedAsset : a)));
      notify('Asset updated');
      return savedAsset;
    },
    [notify]
  );

  const replaceAssetFile = useCallback(
    async (id: string, file: File) => {
      const savedAsset = await replaceAssetFileRequest(id, file);
      setAssets((prev) => prev.map((asset) => (asset.id === id ? savedAsset : asset)));
      notify('Asset file replaced', `"${savedAsset.name}" was updated.`);
      return savedAsset;
    },
    [notify]
  );

  const deleteAssets = useCallback(
    async (ids: string[]) => {
      await deleteAssetsRequest(ids);
      const setIds = new Set(ids);
      setAssets((prev) => prev.filter((a) => !setIds.has(a.id)));
      notify(`${ids.length} asset${ids.length > 1 ? 's' : ''} deleted`, undefined, 'info');
    },
    [notify]
  );

  // Fonts
  const addFont = useCallback(
    async (font: { name: string; languages: FontItem['languages']; file: File }) => {
      const savedFont = await registerFont(font);
      setFonts((prev) => [savedFont, ...prev]);
      notify('Font registered', `"${savedFont.name}" is now available in the Font Library.`);
    },
    [notify]
  );

  const toggleFontStatus = useCallback(
    async (id: string) => {
      const font = fonts.find((item) => item.id === id);
      if (!font) return;
      const updatedFont = await updateFont(id, {
        status: font.status === 'Active' ? 'Disabled' : 'Active',
      });
      setFonts((prev) => prev.map((item) => (item.id === id ? updatedFont : item)));
      notify('Font status updated', undefined, 'info');
    },
    [fonts, notify]
  );

  const deleteFont = useCallback(
    async (id: string) => {
      await deleteFontRequest(id);
      setFonts((prev) => prev.filter((f) => f.id !== id));
      notify('Font removed', undefined, 'info');
    },
    [notify]
  );

  // Gujarati Content
  const addContent = useCallback(
    async (item: Omit<GujaratiContentItem, 'id' | 'usageCount'>) => {
      const savedContent = await createContentRequest(item);
      setContents((prev) => [savedContent, ...prev]);
      notify('Content snippet saved', `"${savedContent.title}" added to Gujarati Content Library.`);
    },
    [notify]
  );

  const updateContent = useCallback(
    async (id: string, patch: Partial<Omit<GujaratiContentItem, 'id' | 'usageCount'>>) => {
      const savedContent = await updateContentRequest(id, patch);
      setContents((prev) => prev.map((c) => (c.id === id ? savedContent : c)));
      notify('Content updated');
    },
    [notify]
  );

  const duplicateContent = useCallback(
    async (id: string) => {
      const orig = contents.find((c) => c.id === id);
      if (!orig) return;
      const duplicated = await createContentRequest({
        title: `${orig.title} (Copy)`,
        gujaratiText: orig.gujaratiText,
        transliteration: orig.transliteration,
        englishTranslation: orig.englishTranslation,
        category: orig.category,
        writingStyle: orig.writingStyle,
        tags: orig.tags,
      });
      setContents((prev) => [duplicated, ...prev]);
      notify('Content duplicated');
    },
    [contents, notify]
  );

  const deleteContent = useCallback(
    async (id: string) => {
      await deleteContentRequest(id);
      setContents((prev) => prev.filter((c) => c.id !== id));
      notify('Content deleted', undefined, 'info');
    },
    [notify]
  );

  // Events
  const addEvent = useCallback(
    async (ev: Omit<WeddingEventItem, 'id' | 'order'>) => {
      const event = await createWeddingEventRequest(ev);
      setEvents((prev) => [...prev, event]);
      notify('Wedding event added');
    },
    [notify]
  );

  const updateEvent = useCallback(
    async (id: string, patch: Partial<Omit<WeddingEventItem, 'id' | 'order'>>) => {
      const event = await updateWeddingEventRequest(id, patch);
      setEvents((prev) => prev.map((current) => (current.id === id ? event : current)));
      notify('Wedding event updated');
    },
    [notify]
  );

  const toggleEventActive = useCallback(
    async (id: string) => {
      const current = events.find((event) => event.id === id);
      if (!current) return;
      const updated = await updateWeddingEventRequest(id, { isActive: !current.isActive });
      setEvents((prev) => prev.map((event) => (event.id === id ? updated : event)));
      notify(updated.isActive ? 'Wedding event enabled' : 'Wedding event disabled');
    },
    [events, notify]
  );

  const deleteEvent = useCallback(
    async (id: string) => {
      await deleteWeddingEventRequest(id);
      setEvents((prev) => prev.filter((event) => event.id !== id));
      notify('Wedding event deleted', undefined, 'info');
    },
    [notify]
  );

  // Categories
  const addCategory = useCallback(
    async (cat: Omit<CategoryItem, 'id' | 'templateCount'>) => {
      const category = await createCategoryRequest(cat);
      setCategories((prev) => [...prev, category]);
      notify('Category added');
    },
    [notify]
  );

  const updateCategory = useCallback(
    async (id: string, patch: Partial<Omit<CategoryItem, 'id' | 'templateCount'>>) => {
      const category = await updateCategoryRequest(id, patch);
      setCategories((prev) => prev.map((current) => (current.id === id ? category : current)));
      notify('Category updated');
    },
    [notify]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      await deleteCategoryRequest(id);
      setCategories((prev) => prev.filter((category) => category.id !== id));
      notify('Category deleted', undefined, 'info');
    },
    [notify]
  );

  // Users
  const inviteUser = useCallback(
    (name: string, email: string, role: TeamUser['role']) => {
      setUsers((prev) => [
        ...prev,
        { id: uid('usr'), name, email, role, status: 'Invited', lastActive: 'Pending invite', templatesCreated: 0 },
      ]);
      notify('Team member invited', `Invitation sent to ${email}.`);
    },
    [notify]
  );

  const updateUserRole = useCallback(
    (id: string, role: TeamUser['role']) => {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
      notify('Role updated', undefined, 'info');
    },
    [notify]
  );

  const updateSettings = useCallback(
    async (patch: Partial<StudioSettings>) => {
      const saved = await updateSettingsRequest(patch);
      setSettings({
        studioName: saved.studioName,
        defaultPageWidth: saved.defaultPageWidth,
        defaultPageHeight: saved.defaultPageHeight,
        exportDpi: saved.exportDpi,
        ocrEngine: saved.ocrEngine,
        androidReleaseChannel: saved.androidReleaseChannel,
        autoSaveDrafts: saved.autoSaveDrafts,
      });
      notify('Settings saved');
    },
    [notify]
  );

  const askConfirm = useCallback((state: ConfirmModalState) => {
    setConfirmModal(state);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmModal(null);
  }, []);

  const categoriesWithCounts = useMemo(
    () =>
      categories.map((category) => ({
        ...category,
        templateCount: Math.max(
          category.templateCount,
          templates.filter((template) => template.category === category.name).length
        ),
      })),
    [categories, templates]
  );

  const value = useMemo(
    () => ({
      route,
      navigate,
      globalSearch,
      setGlobalSearch,
      sidebarCollapsed,
      setSidebarCollapsed,
      createModalOpen,
      setCreateModalOpen,
      previewTemplate,
      setPreviewTemplate,
      templates,
      createBlankTemplate,
      openInBuilder,
      duplicateTemplate,
      archiveTemplate,
      deleteTemplate,
      activeTemplate,
      activePageId,
      setActivePageId,
      selectedElementIds,
      setSelectedElementIds,
      canUndo: pastHistory.length > 0,
      canRedo: futureHistory.length > 0,
      undo,
      redo,
      updateActiveTemplateMeta,
      updatePage,
      addPage,
      duplicatePage,
      deletePage,
      reorderPages,
      addElementToActivePage,
      updateElement,
      deleteElements,
      duplicateElement,
      reorderElementLayer,
      groupSelectedElements,
      saveBuilderDraft,
      publishBuilderTemplate,
      builderDirty,
      extractionHistory,
      activePdfFile,
      setActivePdfFile,
      extractedElements,
      setExtractedElements,
      reconstructAndOpenInBuilder,
      openHistoryJobForReview,
      assets,
      addAsset,
      updateAsset,
      replaceAssetFile,
      deleteAssets,
      fonts,
      addFont,
      toggleFontStatus,
      deleteFont,
      contents,
      addContent,
      updateContent,
      duplicateContent,
      deleteContent,
      events,
      addEvent,
      updateEvent,
      toggleEventActive,
      deleteEvent,
      categories: categoriesWithCounts,
      addCategory,
      updateCategory,
      deleteCategory,
      users,
      inviteUser,
      updateUserRole,
      activities,
      settings,
      updateSettings,
      toasts,
      notify,
      dismissToast,
      confirmModal,
      askConfirm,
      closeConfirm,
    }),
    [
      route,
      navigate,
      globalSearch,
      sidebarCollapsed,
      createModalOpen,
      previewTemplate,
      templates,
      createBlankTemplate,
      openInBuilder,
      duplicateTemplate,
      archiveTemplate,
      deleteTemplate,
      activeTemplate,
      activePageId,
      selectedElementIds,
      pastHistory.length,
      futureHistory.length,
      undo,
      redo,
      updateActiveTemplateMeta,
      updatePage,
      addPage,
      duplicatePage,
      deletePage,
      reorderPages,
      addElementToActivePage,
      updateElement,
      deleteElements,
      duplicateElement,
      reorderElementLayer,
      groupSelectedElements,
      saveBuilderDraft,
      publishBuilderTemplate,
      builderDirty,
      extractionHistory,
      activePdfFile,
      extractedElements,
      reconstructAndOpenInBuilder,
      openHistoryJobForReview,
      assets,
      addAsset,
      updateAsset,
      replaceAssetFile,
      deleteAssets,
      fonts,
      addFont,
      toggleFontStatus,
      deleteFont,
      contents,
      addContent,
      updateContent,
      duplicateContent,
      deleteContent,
      events,
      addEvent,
      updateEvent,
      toggleEventActive,
      deleteEvent,
      categoriesWithCounts,
      addCategory,
      updateCategory,
      deleteCategory,
      users,
      inviteUser,
      updateUserRole,
      activities,
      settings,
      updateSettings,
      toasts,
      notify,
      dismissToast,
      confirmModal,
      askConfirm,
      closeConfirm,
    ]
  );

  if (loadError) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#F8F6F2] p-6">
        <section className="max-w-lg rounded-xl border border-[#E8E5E0] bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-[#252333]">Unable to connect to the backend</h1>
          <p className="mt-2 text-sm text-[#777481]">{loadError}</p>
          <p className="mt-3 text-sm text-[#777481]">
            Start the Node backend and confirm that PostgreSQL is available, then reload this page.
          </p>
          <button
            type="button"
            className="mt-5 rounded-md bg-[#862C43] px-4 py-2 text-sm font-medium text-white"
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        </section>
      </main>
    );
  }

  if (!isHydrated) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#F8F6F2] text-sm text-[#777481]">
        Connecting to PostgreSQL…
      </main>
    );
  }

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
};
