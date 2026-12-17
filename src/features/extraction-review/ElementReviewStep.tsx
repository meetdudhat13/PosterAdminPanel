import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Cpu,
  Eye,
  FolderPlus,
  Image as ImageIcon,
  Layers,
  PenTool,
  Replace,
  ScanText,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { KankotriArtwork } from '../../components/artwork/KankotriArtwork';
import { Button } from '../../components/common/Button';
import { PageRenderer } from '../../components/common/PageRenderer';
import { StatusBadge } from '../../components/common/StatusBadge';
import type {
  ArtworkKey,
  ExtractedCategory,
  ExtractedElement,
  ExtractionMethod,
  TemplatePage,
} from '../../types';

interface ElementReviewStepProps {
  fileName: string;
  pageCount: number;
  elements: ExtractedElement[];
  onChangeElements: React.Dispatch<React.SetStateAction<ExtractedElement[]>>;
  onBackToSummary: () => void;
  onReconstruct: () => void;
}

const CATEGORY_TABS: Array<{ id: ExtractedCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'text', label: 'Text' },
  { id: 'images', label: 'Images' },
  { id: 'vectors', label: 'Vectors' },
  { id: 'backgrounds', label: 'Backgrounds' },
  { id: 'decorations', label: 'Decorations' },
  { id: 'unknown', label: 'Unknown' },
];

const METHOD_META: Record<
  ExtractionMethod,
  { label: string; tone: 'success' | 'warning' | 'brand' | 'gold'; borderColor: string }
> = {
  direct: { label: 'Direct PDF', tone: 'success', borderColor: '#27845B' },
  ocr: { label: 'OCR Text', tone: 'warning', borderColor: '#D49A36' },
  'ai-segment': { label: 'AI Segmented', tone: 'brand', borderColor: '#862C43' },
  manual: { label: 'Manual / Verified', tone: 'gold', borderColor: '#B88B45' },
};

const ARTWORK_OPTIONS: ArtworkKey[] = [
  'ganesh-traditional',
  'ganesh-minimal',
  'border-mandala',
  'border-arch',
  'floral-toran',
  'floral-corner',
  'kalash-motif',
  'mandap-illustration',
  'swastik-om',
  'divider-ornate',
];

export const ElementReviewStep: React.FC<ElementReviewStepProps> = ({
  fileName,
  pageCount,
  elements,
  onChangeElements,
  onBackToSummary,
  onReconstruct,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState<ExtractedCategory | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(elements[0]?.id ?? '');
  const [compareMode, setCompareMode] = useState(false);
  const [zoom, setZoom] = useState(0.85);
  const [showReplacePicker, setShowReplacePicker] = useState(false);

  const pageElements = useMemo(
    () => elements.filter((el) => el.pageNumber === currentPage),
    [elements, currentPage]
  );

  const filteredList = useMemo(
    () =>
      categoryFilter === 'all'
        ? pageElements
        : pageElements.filter((el) => el.category === categoryFilter),
    [categoryFilter, pageElements]
  );

  const selected = useMemo(
    () => elements.find((e) => e.id === selectedId) ?? pageElements[0] ?? null,
    [elements, pageElements, selectedId]
  );

  const updateSelected = (patch: Partial<ExtractedElement>) => {
    if (!selected) return;
    onChangeElements((prev) =>
      prev.map((item) => (item.id === selected.id ? { ...item, ...patch } : item))
    );
  };

  const handleDeleteSelected = () => {
    if (!selected) return;
    const remaining = elements.filter((e) => e.id !== selected.id);
    onChangeElements(remaining);
    const nextOnPage = remaining.find((e) => e.pageNumber === currentPage);
    setSelectedId(nextOnPage?.id ?? '');
  };

  const handleMarkAsBackground = () => {
    if (!selected) return;
    updateSelected({
      isBackground: !selected.isBackground,
      category: !selected.isBackground ? 'backgrounds' : 'vectors',
      method: 'manual',
    });
  };

  const handleAssignGroup = () => {
    if (!selected) return;
    const nextGroup = selected.groupId ? undefined : `grp-page-${currentPage}`;
    updateSelected({ groupId: nextGroup });
  };

  // Build live reconstructed preview page from current extracted elements
  const reconstructedPage: TemplatePage = useMemo(() => {
    const bg = pageElements.find((e) => e.isBackground || e.category === 'backgrounds');
    return {
      id: `preview-p-${currentPage}`,
      name: `Page ${currentPage}`,
      width: 420,
      height: 594,
      backgroundColor: bg?.fill ?? '#FFFBF2',
      backgroundPattern: 'parchment',
      elements: pageElements
        .filter((e) => e.id !== bg?.id)
        .map((e) => ({
          id: e.id,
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
          text: e.text,
          fontFamily: e.fontFamily ?? 'Noto Sans Gujarati',
          fontSize: e.fontSize ?? 14,
          fontWeight: 600,
          color: e.color ?? '#252333',
          textAlign: 'center',
          lineHeight: 1.45,
          fill: e.fill,
          stroke: e.stroke,
          artworkKey: e.artworkKey,
          tintColor: '#D1A65A',
        })),
    };
  }, [currentPage, pageElements]);

  const needsReviewOnPage = pageElements.filter((e) => e.needsReview || e.confidence < 0.85).length;

  const getCategoryIcon = (cat: ExtractedCategory) => {
    switch (cat) {
      case 'text':
        return <Type className="w-3.5 h-3.5" />;
      case 'images':
        return <ImageIcon className="w-3.5 h-3.5" />;
      case 'vectors':
        return <Shapes className="w-3.5 h-3.5" />;
      case 'backgrounds':
        return <Layers className="w-3.5 h-3.5" />;
      case 'decorations':
        return <Sparkles className="w-3.5 h-3.5" />;
      case 'unknown':
        return <AlertTriangle className="w-3.5 h-3.5 text-[#C94C4C]" />;
    }
  };

  return (
    <div className="bg-white border border-[#E8E5E0] rounded-lg overflow-hidden flex flex-col">
      {/* Review Workspace Top Strip */}
      <div className="px-4 py-2.5 border-b border-[#E8E5E0] bg-[#FAF9F7] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="xs" onClick={onBackToSummary} leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}>
            Summary
          </Button>
          <div className="h-4 w-px bg-[#E8E5E0]" />
          <div>
            <span className="text-xs font-semibold text-[#252333]">{fileName}</span>
            <span className="text-[11px] text-[#777481] ml-2">
              {pageElements.length} detected elements on Page {currentPage}
            </span>
          </div>
          {needsReviewOnPage > 0 && (
            <StatusBadge
              label={`${needsReviewOnPage} uncertain / OCR`}
              tone="warning"
              dot
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={compareMode ? 'accent' : 'secondary'}
            size="xs"
            leftIcon={<Columns2 className="w-3.5 h-3.5" />}
            onClick={() => setCompareMode((v) => !v)}
          >
            {compareMode ? 'Exit Compare' : 'Compare Original vs Reconstructed'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<PenTool className="w-3.5 h-3.5" />}
            onClick={onReconstruct}
          >
            Open in Template Builder
          </Button>
        </div>
      </div>

      {/* 3-panel Review Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
        {/* LEFT PANEL: Detected Elements Tree */}
        <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[#E8E5E0] flex flex-col bg-white">
          <div className="p-2.5 border-b border-[#E8E5E0] flex flex-wrap gap-1">
            {CATEGORY_TABS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? pageElements.length
                  : pageElements.filter((e) => e.category === tab.id).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                    categoryFilter === tab.id
                      ? 'bg-[#862C43] text-white'
                      : 'bg-[#F7F6F3] text-[#575461] hover:bg-[#EDEAE4]'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#F0EDE8]">
            {filteredList.map((el) => {
              const active = selected?.id === el.id;
              const methodInfo = METHOD_META[el.method];
              return (
                <button
                  key={el.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(el.id);
                    setShowReplacePicker(false);
                  }}
                  className={`w-full px-3 py-2.5 text-left flex items-start gap-2.5 transition-colors ${
                    active ? 'bg-[#F6EAEF]/70' : 'hover:bg-[#FAF9F7]'
                  }`}
                >
                  <span className="mt-0.5 text-[#575461] shrink-0">{getCategoryIcon(el.category)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-medium text-[#252333] truncate">{el.name}</span>
                      {(el.needsReview || el.confidence < 0.85) && (
                        <AlertTriangle className="w-3.5 h-3.5 text-[#D49A36] shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <StatusBadge label={methodInfo.label} tone={methodInfo.tone} />
                      <span className="text-[10.5px] text-[#777481] tabular-nums">
                        {Math.round(el.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Provenance Legend */}
          <div className="p-3 border-t border-[#E8E5E0] bg-[#FAF9F7] text-[10.5px] text-[#575461] space-y-1">
            <div className="font-semibold text-[#252333]">Extraction Provenance</div>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-[#27845B]" /> Direct
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-[#D49A36]" /> OCR
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-[#862C43]" /> AI-Segment
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-[#B88B45]" /> Verified
              </span>
            </div>
          </div>
        </div>

        {/* CENTER: Original PDF Bounding Boxes (+ Optional Split Reconstructed Comparison) */}
        <div className="lg:col-span-6 bg-[#EFEDE8] flex flex-col border-b lg:border-b-0 lg:border-r border-[#E8E5E0]">
          {/* Canvas sub-toolbar */}
          <div className="px-3.5 py-2 bg-white border-b border-[#E8E5E0] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="xs"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous PDF page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>
              <span className="text-xs font-medium text-[#252333] px-1.5">
                Page {currentPage} of {pageCount}
              </span>
              <Button
                variant="secondary"
                size="xs"
                disabled={currentPage >= pageCount}
                onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}
                aria-label="Next PDF page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))}
                title="Zoom out"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </Button>
              <span className="text-xs font-medium text-[#575461] w-11 text-center tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                title="Zoom in"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-5 flex items-start justify-center gap-5 canvas-checker">
            {/* Original PDF Page + Bounding Boxes */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#575461]">
                Original PDF Page + Detection Boxes
              </span>
              <div
                className="relative bg-white shadow-md border border-[#D7D2C8]"
                style={{
                  width: `${Math.round(420 * (compareMode ? Math.min(zoom, 0.72) : zoom))}px`,
                  height: `${Math.round(594 * (compareMode ? Math.min(zoom, 0.72) : zoom))}px`,
                }}
              >
                <PageRenderer
                  page={reconstructedPage}
                  scale={compareMode ? Math.min(zoom, 0.72) : zoom}
                />
                {/* Bounding boxes overlay */}
                <div
                  className="absolute inset-0"
                  style={{
                    transform: `scale(${compareMode ? Math.min(zoom, 0.72) : zoom})`,
                    transformOrigin: 'top left',
                    width: '420px',
                    height: '594px',
                  }}
                >
                  {pageElements.map((el) => {
                    const isSel = selected?.id === el.id;
                    const color = METHOD_META[el.method].borderColor;
                    return (
                      <button
                        key={el.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(el.id);
                          setShowReplacePicker(false);
                        }}
                        title={`${el.name} (${METHOD_META[el.method].label} • ${Math.round(el.confidence * 100)}%)`}
                        style={{
                          left: `${el.x}px`,
                          top: `${el.y}px`,
                          width: `${el.width}px`,
                          height: `${el.height}px`,
                          borderColor: color,
                          backgroundColor: isSel ? `${color}1A` : 'transparent',
                        }}
                        className={`absolute border transition-all ${
                          isSel ? 'border-2 z-20 ring-2 ring-[#862C43]/30' : 'border-dashed hover:bg-black/5 z-10'
                        }`}
                      >
                        {isSel && (
                          <span
                            style={{ backgroundColor: color }}
                            className="absolute -top-5 left-0 px-1.5 py-0.5 text-[9.5px] font-medium text-white rounded-xs whitespace-nowrap shadow-xs"
                          >
                            {el.name}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Optional Reconstructed Comparison */}
            {compareMode && (
              <div className="flex flex-col items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#862C43]">
                  Reconstructed Editable Template
                </span>
                <div className="shadow-md border border-[#D7D2C8] bg-white">
                  <PageRenderer page={reconstructedPage} scale={Math.min(zoom, 0.72)} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Selected Element Inspector */}
        <div className="lg:col-span-3 bg-white flex flex-col">
          <div className="px-4 py-3 border-b border-[#E8E5E0] flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#575461]">
              Element Properties
            </h3>
            {selected && (
              <StatusBadge
                label={METHOD_META[selected.method].label}
                tone={METHOD_META[selected.method].tone}
              />
            )}
          </div>

          {!selected ? (
            <div className="p-6 text-center text-xs text-[#777481]">
              Select any bounding box or layer on the left to inspect its extraction confidence and edit properties.
            </div>
          ) : (
            <div className="p-4 space-y-4 overflow-y-auto flex-1 text-xs">
              {/* Confidence & Verification Notice */}
              <div
                className={`p-3 rounded-md border ${
                  selected.needsReview || selected.confidence < 0.85
                    ? 'bg-[#FDF5E7] border-[#F0D9AE]'
                    : 'bg-[#F7F6F3] border-[#E8E5E0]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#252333] inline-flex items-center gap-1.5">
                    {selected.method === 'ocr' ? (
                      <ScanText className="w-3.5 h-3.5 text-[#A87620]" />
                    ) : selected.method === 'ai-segment' ? (
                      <Cpu className="w-3.5 h-3.5 text-[#862C43]" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#27845B]" />
                    )}
                    Confidence Score
                  </span>
                  <span className="font-semibold tabular-nums text-[#252333]">
                    {Math.round(selected.confidence * 100)}%
                  </span>
                </div>
                {selected.notes && (
                  <p className="text-[11px] text-[#575461] mt-1.5 leading-snug">{selected.notes}</p>
                )}
                {selected.needsReview && (
                  <button
                    type="button"
                    onClick={() =>
                      updateSelected({
                        needsReview: false,
                        confidence: 0.99,
                        method: 'manual',
                        notes: 'Verified by designer during extraction review.',
                      })
                    }
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#862C43] hover:underline"
                  >
                    <CheckCircle2 className="w-3 h-3" /> Mark as Verified
                  </button>
                )}
              </div>

              {/* Element Name & Type */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-[#777481] mb-1">
                    Layer Name
                  </label>
                  <input
                    type="text"
                    value={selected.name}
                    onChange={(e) => updateSelected({ name: e.target.value })}
                    className="w-full h-8 px-2.5 border border-[#E8E5E0] rounded text-xs focus:outline-none focus:border-[#862C43]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#777481] mb-1">
                    Mapped Element Type
                  </label>
                  <select
                    value={selected.targetType}
                    onChange={(e) =>
                      updateSelected({ targetType: e.target.value as ExtractedElement['targetType'] })
                    }
                    className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs bg-white focus:outline-none focus:border-[#862C43]"
                  >
                    <option value="text">Text Block</option>
                    <option value="illustration">Illustration / Motif</option>
                    <option value="divider">Decorative Divider</option>
                    <option value="shape">Shape / Background Fill</option>
                    <option value="image">Raster Image</option>
                  </select>
                </div>
              </div>

              {/* Coordinates */}
              <div>
                <div className="text-[11px] font-medium text-[#777481] mb-1.5">Coordinates (px)</div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['X', 'x'],
                      ['Y', 'y'],
                      ['W', 'width'],
                      ['H', 'height'],
                    ] as const
                  ).map(([label, key]) => (
                    <div key={key} className="flex items-center border border-[#E8E5E0] rounded px-2 h-7.5">
                      <span className="text-[10.5px] text-[#777481] w-5">{label}</span>
                      <input
                        type="number"
                        value={selected[key]}
                        onChange={(e) => updateSelected({ [key]: Number(e.target.value) || 0 })}
                        className="w-full text-right text-xs tabular-nums focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Edit text if text element */}
              {selected.targetType === 'text' && (
                <div>
                  <label className="block text-[11px] font-medium text-[#777481] mb-1">
                    Gujarati / Extracted Text
                  </label>
                  <textarea
                    rows={4}
                    value={selected.text ?? ''}
                    onChange={(e) =>
                      updateSelected({
                        text: e.target.value,
                        method: 'manual',
                        needsReview: false,
                        confidence: 0.99,
                      })
                    }
                    className="w-full p-2 border border-[#E8E5E0] rounded font-gujarati text-xs focus:outline-none focus:border-[#862C43]"
                  />
                </div>
              )}

              {/* Replace Image / Motif */}
              {(selected.targetType === 'illustration' ||
                selected.targetType === 'image' ||
                selected.targetType === 'divider') && (
                <div className="space-y-2">
                  <Button
                    variant="secondary"
                    size="xs"
                    className="w-full"
                    leftIcon={<Replace className="w-3.5 h-3.5" />}
                    onClick={() => setShowReplacePicker((v) => !v)}
                  >
                    {showReplacePicker ? 'Hide Asset Replacement' : 'Replace Image / Motif'}
                  </Button>

                  {showReplacePicker && (
                    <div className="grid grid-cols-3 gap-1.5 p-2 bg-[#FAF9F7] border border-[#E8E5E0] rounded">
                      {ARTWORK_OPTIONS.map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            updateSelected({ artworkKey: key, method: 'manual', needsReview: false });
                            setShowReplacePicker(false);
                          }}
                          className={`p-1.5 rounded border bg-white hover:border-[#862C43] h-12 flex items-center justify-center ${
                            selected.artworkKey === key ? 'border-[#862C43] ring-1 ring-[#862C43]' : 'border-[#E8E5E0]'
                          }`}
                          title={key}
                        >
                          <KankotriArtwork artworkKey={key} className="w-8 h-8" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Quick classification actions */}
              <div className="pt-2 border-t border-[#E8E5E0] space-y-2">
                <Button
                  variant="secondary"
                  size="xs"
                  className="w-full justify-start"
                  leftIcon={<Eye className="w-3.5 h-3.5" />}
                  onClick={handleMarkAsBackground}
                >
                  {selected.isBackground ? 'Unmark Background Layer' : 'Mark as Background'}
                </Button>

                <Button
                  variant="secondary"
                  size="xs"
                  className="w-full justify-start"
                  leftIcon={<FolderPlus className="w-3.5 h-3.5" />}
                  onClick={handleAssignGroup}
                >
                  {selected.groupId ? `Ungroup (${selected.groupId})` : 'Group Element'}
                </Button>

                <Button
                  variant="ghost"
                  size="xs"
                  className="w-full justify-start text-[#C94C4C] hover:bg-[#FCEEEE]"
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  onClick={handleDeleteSelected}
                >
                  Delete Element
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
