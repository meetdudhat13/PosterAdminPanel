import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Copy,
  Eye,
  EyeOff,
  FolderPlus,
  Image as ImageIcon,
  Layers,
  Lock,
  MapPin,
  QrCode,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  Unlock,
} from 'lucide-react';
import React, { useState } from 'react';
import { KankotriArtwork } from '../../components/artwork/KankotriArtwork';
import { Button } from '../../components/common/Button';
import { API_BASE_URL } from '../../services/api/config';
import type { useBuilderRightPanel } from '../../hooks/useStudioScreens';
import type { CanvasElement, TemplatePage, TemplateStatus, TemplateTier } from '../../types';

const SWATCHES = ['#862C43', '#B88B45', '#D1A65A', '#252333', '#12352C', '#1E2538', '#9A3412', '#FFFFFF'];

export const BuilderRightPanel: React.FC<ReturnType<typeof useBuilderRightPanel>> = ({
  activeTemplate,
  activePageId,
  selectedElementIds,
  setSelectedElementIds,
  updateActiveTemplateMeta,
  updatePage,
  updateElement,
  deleteElements,
  duplicateElement,
  reorderElementLayer,
  groupSelectedElements,
  assets,
  fonts,
  contents,
  settings,
  updateSettings,
}) => {
  const [tab, setTab] = useState<'properties' | 'layers'>('properties');
  const [showSnippetPicker, setShowSnippetPicker] = useState(false);
  const [showArtworkPicker, setShowArtworkPicker] = useState(false);
  const [dragLayerIdx, setDragLayerIdx] = useState<number | null>(null);

  const page = activeTemplate.pages.find((p) => p.id === activePageId) ?? activeTemplate.pages[0];
  const primaryId = selectedElementIds[0];
  const selected = page?.elements.find((e) => e.id === primaryId) ?? null;

  const activeFonts = fonts.filter((f) => f.status === 'Active');

  const getLayerIcon = (el: CanvasElement) => {
    switch (el.type) {
      case 'text':
        return <Type className="w-3.5 h-3.5 text-[#862C43]" />;
      case 'image':
      case 'photo-frame':
        return <ImageIcon className="w-3.5 h-3.5 text-[#B88B45]" />;
      case 'shape':
        return <Shapes className="w-3.5 h-3.5 text-[#575461]" />;
      case 'location':
        return <MapPin className="w-3.5 h-3.5 text-[#27845B]" />;
      case 'qr':
        return <QrCode className="w-3.5 h-3.5 text-[#252333]" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-[#B88B45]" />;
    }
  };

  // Visual top-to-bottom layers (reverse of elements array so top z-index is at top)
  const reversedElements = page ? [...page.elements].reverse() : [];

  return (
    <aside className="w-[288px] shrink-0 bg-white border-l border-[#E8E5E0] flex flex-col h-full">
      {/* Top Tabs */}
      <div className="grid grid-cols-2 border-b border-[#E8E5E0] bg-[#FAF9F7]">
        <button
          type="button"
          onClick={() => setTab('properties')}
          className={`py-2.5 text-xs font-medium border-b-2 transition-colors ${
            tab === 'properties'
              ? 'border-[#862C43] text-[#862C43] bg-white'
              : 'border-transparent text-[#777481] hover:text-[#252333]'
          }`}
        >
          Properties
        </button>
        <button
          type="button"
          onClick={() => setTab('layers')}
          className={`py-2.5 text-xs font-medium border-b-2 transition-colors inline-flex items-center justify-center gap-1.5 ${
            tab === 'layers'
              ? 'border-[#862C43] text-[#862C43] bg-white'
              : 'border-transparent text-[#777481] hover:text-[#252333]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Layers ({page?.elements.length ?? 0})
        </button>
      </div>

      {/* TAB 1: CONTEXTUAL PROPERTIES */}
      {tab === 'properties' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
          {!selected ? (
            /* DOCUMENT & PAGE SETTINGS */
            <>
              <div className="space-y-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
                  Document Properties
                </div>
                <div>
                  <label className="block text-[11px] text-[#777481] mb-1">Template Title</label>
                  <input
                    type="text"
                    value={activeTemplate.name}
                    onChange={(e) => updateActiveTemplateMeta({ name: e.target.value })}
                    className="w-full h-8 px-2.5 border border-[#E8E5E0] rounded text-xs focus:outline-none focus:border-[#862C43]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#777481] mb-1">Tier</label>
                    <select
                      value={activeTemplate.tier}
                      onChange={(e) => updateActiveTemplateMeta({ tier: e.target.value as TemplateTier })}
                      className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs bg-white"
                    >
                      <option value="Free">Free</option>
                      <option value="Premium">Premium</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#777481] mb-1">Status</label>
                    <select
                      value={activeTemplate.status}
                      onChange={(e) => updateActiveTemplateMeta({ status: e.target.value as TemplateStatus })}
                      className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs bg-white"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Published">Published</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                </div>
              </div>

              {page && (
                <div className="pt-4 border-t border-[#E8E5E0] space-y-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
                    Page Dimensions
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center border border-[#E8E5E0] rounded px-2 h-8">
                      <span className="text-[11px] text-[#777481] mr-1">W</span>
                      <input
                        type="number"
                        value={page.width}
                        onChange={(e) => updatePage(page.id, { width: Math.max(240, Number(e.target.value) || 420) })}
                        className="w-full text-right tabular-nums focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center border border-[#E8E5E0] rounded px-2 h-8">
                      <span className="text-[11px] text-[#777481] mr-1">H</span>
                      <input
                        type="number"
                        value={page.height}
                        onChange={(e) => updatePage(page.id, { height: Math.max(300, Number(e.target.value) || 594) })}
                        className="w-full text-right tabular-nums focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {[
                      ['A5 Portrait', 420, 594],
                      ['Square', 480, 480],
                      ['Story 9:16', 360, 640],
                    ].map(([label, w, h]) => (
                      <button
                        key={String(label)}
                        type="button"
                        onClick={() => updatePage(page.id, { width: Number(w), height: Number(h) })}
                        className="px-2 py-1 rounded border border-[#E8E5E0] text-[10.5px] text-[#575461] hover:border-[#862C43]"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {page && (
                <div className="pt-4 border-t border-[#E8E5E0] space-y-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
                    Background Settings
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label="Page background color"
                      value={page.backgroundColor}
                      onChange={(e) =>
                        updatePage(page.id, {
                          backgroundColor: e.target.value,
                          backgroundImageUrl: undefined,
                        })
                      }
                      className="w-8 h-8 rounded border border-[#E8E5E0] cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={page.backgroundColor}
                      onChange={(e) => updatePage(page.id, { backgroundColor: e.target.value, backgroundImageUrl: undefined })}
                      className="flex-1 h-8 px-2.5 border border-[#E8E5E0] rounded font-mono text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['#FFFDF7', '#FAF5EB', '#FFF7F2', '#FDF8F6', '#12352C', '#1E2538'].map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => updatePage(page.id, { backgroundColor: bg, backgroundImageUrl: undefined })}
                        className="w-6 h-6 rounded border border-[#D8D3CA]"
                        style={{ backgroundColor: bg }}
                        title={bg}
                      />
                    ))}
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#777481] mb-1">Paper Texture</label>
                    <select
                      value={page.backgroundPattern ?? 'none'}
                      onChange={(e) =>
                        updatePage(page.id, {
                          backgroundPattern: e.target.value as TemplatePage['backgroundPattern'],
                          backgroundImageUrl: undefined,
                        })
                      }
                      className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs bg-white"
                    >
                      <option value="none">Clean Solid</option>
                      <option value="parchment">Handmade Parchment</option>
                      <option value="silk">Banarasi Silk Sheen</option>
                      <option value="mandala-watermark">Mandala Watermark</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#E8E5E0] space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
                  Export Settings
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#575461]">Android Print Resolution</span>
                  <select
                    value={settings.exportDpi}
                    onChange={(e) => updateSettings({ exportDpi: e.target.value as '300' | '600' })}
                    className="h-7 px-2 border border-[#E8E5E0] rounded text-xs bg-white"
                  >
                    <option value="300">300 DPI</option>
                    <option value="600">600 DPI</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            /* SELECTED ELEMENT CONTEXTUAL CONTROLS */
            <>
              <div className="flex items-center justify-between pb-2 border-b border-[#E8E5E0]">
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-[#777481] font-semibold">
                    {selected.type}
                  </div>
                  <div className="font-semibold text-[#252333] truncate">{selected.name}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => duplicateElement(selected.id)}
                    title="Duplicate layer"
                    className="p-1.5 rounded hover:bg-[#F7F6F3] text-[#575461]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteElements([selected.id])}
                    title="Delete layer"
                    className="p-1.5 rounded hover:bg-[#FCEEEE] text-[#C94C4C]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* TEXT CONTROLS */}
              {selected.type === 'text' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
                      Gujarati Text Editor
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowSnippetPicker((v) => !v)}
                      className="inline-flex items-center gap-1 text-[11px] text-[#862C43] font-medium hover:underline"
                    >
                      <BookOpen className="w-3 h-3" /> Snippets
                    </button>
                  </div>

                  {showSnippetPicker && (
                    <div className="p-2 bg-[#FAF9F7] border border-[#E8E5E0] rounded space-y-1 max-h-36 overflow-y-auto">
                      {contents.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            updateElement(selected.id, { text: c.gujaratiText });
                            setShowSnippetPicker(false);
                          }}
                          className="w-full text-left p-1.5 rounded hover:bg-white border border-transparent hover:border-[#E8E5E0]"
                        >
                          <div className="text-[11px] font-medium text-[#252333]">{c.title}</div>
                          <div className="text-[10.5px] font-gujarati text-[#777481] truncate">
                            {c.gujaratiText}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  <textarea
                    rows={3}
                    value={selected.text ?? ''}
                    onChange={(e) => updateElement(selected.id, { text: e.target.value })}
                    className="w-full p-2 border border-[#E8E5E0] rounded font-gujarati text-xs focus:outline-none focus:border-[#862C43]"
                  />

                  <div>
                    <label className="block text-[11px] text-[#777481] mb-1">Font Family</label>
                    <select
                      value={selected.fontFamily ?? 'Noto Sans Gujarati'}
                      onChange={(e) => updateElement(selected.id, { fontFamily: e.target.value })}
                      className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs bg-white"
                    >
                      {!activeFonts.some((font) => (font.cssFamily ?? font.name) === selected.fontFamily) &&
                        selected.fontFamily && (
                          <option value={selected.fontFamily}>{selected.fontFamily}</option>
                        )}
                      {activeFonts.map((f) => (
                        <option key={f.id} value={f.cssFamily ?? f.name}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-[#777481] mb-1">Font Size</label>
                      <input
                        type="number"
                        min={8}
                        max={72}
                        value={selected.fontSize ?? 14}
                        onChange={(e) => updateElement(selected.id, { fontSize: Number(e.target.value) || 14 })}
                        className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#777481] mb-1">Weight</label>
                      <select
                        value={selected.fontWeight ?? 500}
                        onChange={(e) => updateElement(selected.id, { fontWeight: Number(e.target.value) })}
                        className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs bg-white"
                      >
                        <option value={400}>Regular (400)</option>
                        <option value={500}>Medium (500)</option>
                        <option value={600}>SemiBold (600)</option>
                        <option value={700}>Bold (700)</option>
                      </select>
                    </div>
                  </div>

                  {/* Color & Alignment */}
                  <div className="space-y-2">
                    <label className="block text-[11px] text-[#777481]">Text Color & Alignment</label>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={selected.color ?? '#252333'}
                          onChange={(e) => updateElement(selected.id, { color: e.target.value })}
                          className="w-7 h-7 rounded border border-[#E8E5E0] cursor-pointer p-0.5"
                        />
                        {SWATCHES.slice(0, 4).map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => updateElement(selected.id, { color: hex })}
                            className="w-5 h-5 rounded-xs border border-[#E8E5E0]"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>

                      <div className="inline-flex border border-[#E8E5E0] rounded overflow-hidden">
                        {(
                          [
                            ['left', AlignLeft],
                            ['center', AlignCenter],
                            ['right', AlignRight],
                          ] as const
                        ).map(([align, Icon]) => (
                          <button
                            key={align}
                            type="button"
                            onClick={() => updateElement(selected.id, { textAlign: align })}
                            className={`p-1.5 ${
                              selected.textAlign === align
                                ? 'bg-[#862C43] text-white'
                                : 'bg-white text-[#575461] hover:bg-[#F7F6F3]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-[#777481] mb-1">Line Height</label>
                      <input
                        type="number"
                        step={0.1}
                        min={0.9}
                        max={2.5}
                        value={selected.lineHeight ?? 1.4}
                        onChange={(e) => updateElement(selected.id, { lineHeight: Number(e.target.value) || 1.4 })}
                        className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#777481] mb-1">Letter Spacing</label>
                      <input
                        type="number"
                        step={0.5}
                        min={-2}
                        max={12}
                        value={selected.letterSpacing ?? 0}
                        onChange={(e) => updateElement(selected.id, { letterSpacing: Number(e.target.value) || 0 })}
                        className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* IMAGE / PHOTO-FRAME / ILLUSTRATION CONTROLS */}
              {(selected.type === 'image' ||
                selected.type === 'photo-frame' ||
                selected.type === 'illustration' ||
                selected.type === 'divider') && (
                <div className="space-y-3">
                  <Button
                    variant="secondary"
                    size="xs"
                    className="w-full"
                    onClick={() => setShowArtworkPicker((v) => !v)}
                  >
                    {showArtworkPicker ? 'Close Artwork Picker' : 'Replace Illustration / Motif'}
                  </Button>

                  {showArtworkPicker && (
                    <div className="grid grid-cols-3 gap-1.5 p-2 bg-[#FAF9F7] border border-[#E8E5E0] rounded">
                      {assets.map((asset) => {
                        if (asset.isActive === false || (!asset.fileUrl && !asset.artworkKey)) return null;
                        return (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() => {
                              updateElement(selected.id, {
                                ...(asset.artworkKey ? { artworkKey: asset.artworkKey } : {}),
                                ...(asset.fileUrl
                                  ? { imageUrl: `${API_BASE_URL}${asset.fileUrl}` }
                                  : { imageUrl: undefined }),
                                type: 'illustration',
                              });
                              setShowArtworkPicker(false);
                            }}
                            className="p-1.5 rounded border border-[#E8E5E0] bg-white hover:border-[#862C43] h-11 flex items-center justify-center"
                            title={asset.name}
                          >
                            {asset.fileUrl ? (
                              <img
                                src={`${API_BASE_URL}${asset.fileUrl}`}
                                alt={asset.name}
                                className="w-full h-full object-contain"
                                draggable={false}
                              />
                            ) : asset.artworkKey ? (
                              <KankotriArtwork artworkKey={asset.artworkKey} className="w-7 h-7" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {(selected.type === 'image' || selected.type === 'photo-frame') && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-[#777481] mb-1">Fit Mode</label>
                        <select
                          value={selected.objectFit ?? 'cover'}
                          onChange={(e) =>
                            updateElement(selected.id, {
                              objectFit: e.target.value as CanvasElement['objectFit'],
                            })
                          }
                          className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs bg-white"
                        >
                          <option value="cover">Cover</option>
                          <option value="contain">Contain</option>
                          <option value="fill">Fill</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#777481] mb-1">Radius (px)</label>
                        <input
                          type="number"
                          min={0}
                          max={200}
                          value={selected.borderRadius ?? 8}
                          onChange={(e) =>
                            updateElement(selected.id, { borderRadius: Number(e.target.value) || 0 })
                          }
                          className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs tabular-nums"
                        />
                      </div>
                    </div>
                  )}

                  {(selected.type === 'illustration' || selected.type === 'divider') && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-[#777481] mb-1">Primary Color</label>
                        <input
                          type="color"
                          value={selected.color ?? '#862C43'}
                          onChange={(e) => updateElement(selected.id, { color: e.target.value })}
                          className="w-full h-8 rounded border border-[#E8E5E0] cursor-pointer p-0.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#777481] mb-1">Gold Accent</label>
                        <input
                          type="color"
                          value={selected.tintColor ?? '#D1A65A'}
                          onChange={(e) => updateElement(selected.id, { tintColor: e.target.value })}
                          className="w-full h-8 rounded border border-[#E8E5E0] cursor-pointer p-0.5"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SHAPE CONTROLS */}
              {selected.type === 'shape' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-[#777481] mb-1">Fill Color</label>
                      <input
                        type="color"
                        value={selected.fill ?? '#FAF3E4'}
                        onChange={(e) => updateElement(selected.id, { fill: e.target.value })}
                        className="w-full h-8 rounded border border-[#E8E5E0] cursor-pointer p-0.5"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#777481] mb-1">Border Color</label>
                      <input
                        type="color"
                        value={selected.stroke ?? '#D1A65A'}
                        onChange={(e) => updateElement(selected.id, { stroke: e.target.value })}
                        className="w-full h-8 rounded border border-[#E8E5E0] cursor-pointer p-0.5"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-[#777481] mb-1">Border Width</label>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={selected.strokeWidth ?? 1}
                        onChange={(e) => updateElement(selected.id, { strokeWidth: Number(e.target.value) || 0 })}
                        className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#777481] mb-1">Radius</label>
                      <input
                        type="number"
                        min={0}
                        max={200}
                        value={selected.borderRadius ?? 6}
                        onChange={(e) => updateElement(selected.id, { borderRadius: Number(e.target.value) || 0 })}
                        className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* LOCATION METADATA */}
              {selected.type === 'location' && (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] text-[#777481] mb-1">Venue Name</label>
                    <input
                      type="text"
                      value={selected.meta?.venueName ?? ''}
                      onChange={(e) =>
                        updateElement(selected.id, {
                          meta: { ...selected.meta, venueName: e.target.value },
                        })
                      }
                      className="w-full h-8 px-2 border border-[#E8E5E0] rounded font-gujarati text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#777481] mb-1">Address</label>
                    <input
                      type="text"
                      value={selected.meta?.venueAddress ?? ''}
                      onChange={(e) =>
                        updateElement(selected.id, {
                          meta: { ...selected.meta, venueAddress: e.target.value },
                        })
                      }
                      className="w-full h-8 px-2 border border-[#E8E5E0] rounded font-gujarati text-xs"
                    />
                  </div>
                </div>
              )}

              {/* COMMON TRANSFORM & OPACITY */}
              <div className="pt-3 border-t border-[#E8E5E0] space-y-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
                  Layout & Transform
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['X', 'x'],
                      ['Y', 'y'],
                      ['W', 'width'],
                      ['H', 'height'],
                    ] as const
                  ).map(([lbl, key]) => (
                    <div key={key} className="flex items-center border border-[#E8E5E0] rounded px-2 h-7.5">
                      <span className="text-[10.5px] text-[#777481] w-5">{lbl}</span>
                      <input
                        type="number"
                        value={Math.round(selected[key])}
                        onChange={(e) => updateElement(selected.id, { [key]: Number(e.target.value) || 0 })}
                        className="w-full text-right tabular-nums text-xs focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#777481] mb-1">Rotation (°)</label>
                    <input
                      type="number"
                      value={Math.round(selected.rotation)}
                      onChange={(e) => updateElement(selected.id, { rotation: Number(e.target.value) || 0 })}
                      className="w-full h-8 px-2 border border-[#E8E5E0] rounded text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#777481] mb-1">
                      Opacity ({Math.round(selected.opacity * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={selected.opacity}
                      onChange={(e) => updateElement(selected.id, { opacity: Number(e.target.value) })}
                      className="w-full accent-[#862C43] mt-2"
                    />
                  </div>
                </div>

                {/* Layer Ordering */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Button
                    variant="secondary"
                    size="xs"
                    leftIcon={<ArrowUp className="w-3 h-3" />}
                    onClick={() => reorderElementLayer(selected.id, 'up')}
                  >
                    Bring Forward
                  </Button>
                  <Button
                    variant="secondary"
                    size="xs"
                    leftIcon={<ArrowDown className="w-3 h-3" />}
                    onClick={() => reorderElementLayer(selected.id, 'down')}
                  >
                    Send Backward
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: LAYERS PANEL */}
      {tab === 'layers' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedElementIds.length >= 2 && (
            <div className="p-2.5 border-b border-[#E8E5E0] bg-[#FAF9F7]">
              <Button
                variant="secondary"
                size="xs"
                className="w-full"
                leftIcon={<FolderPlus className="w-3.5 h-3.5" />}
                onClick={groupSelectedElements}
              >
                Group {selectedElementIds.length} Selected Layers
              </Button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto divide-y divide-[#F0EDE8]">
            {reversedElements.map((el, revIdx) => {
              const actualIdx = (page?.elements.length ?? 1) - 1 - revIdx;
              const isSelected = selectedElementIds.includes(el.id);

              return (
                <div
                  key={el.id}
                  draggable
                  onDragStart={() => setDragLayerIdx(actualIdx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragLayerIdx !== null && dragLayerIdx !== actualIdx) {
                      const moved = page.elements[dragLayerIdx];
                      if (moved) reorderElementLayer(moved.id, actualIdx);
                    }
                    setDragLayerIdx(null);
                  }}
                  onClick={(e) =>
                    setSelectedElementIds(
                      e.shiftKey
                        ? isSelected
                          ? selectedElementIds.filter((id) => id !== el.id)
                          : [...selectedElementIds, el.id]
                        : [el.id]
                    )
                  }
                  className={`px-3 py-2 flex items-center gap-2 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#F6EAEF]/80' : 'hover:bg-[#FAF9F7]'
                  }`}
                >
                  <span className="shrink-0">{getLayerIcon(el)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[#252333] truncate">{el.name}</div>
                    {el.groupId && (
                      <div className="text-[10px] text-[#862C43]">Grouped</div>
                    )}
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => updateElement(el.id, { visible: !el.visible })}
                      title={el.visible ? 'Hide layer' : 'Show layer'}
                      className="p-1 rounded text-[#777481] hover:text-[#252333]"
                    >
                      {el.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[#C94C4C]" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateElement(el.id, { locked: !el.locked })}
                      title={el.locked ? 'Unlock layer' : 'Lock layer'}
                      className="p-1 rounded text-[#777481] hover:text-[#252333]"
                    >
                      {el.locked ? <Lock className="w-3.5 h-3.5 text-[#B88B45]" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteElements([el.id])}
                      title="Delete layer"
                      className="p-1 rounded text-[#777481] hover:text-[#C94C4C]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-2.5 border-t border-[#E8E5E0] bg-[#FAF9F7] text-[10.5px] text-[#777481]">
            Tip: Drag layers to reorder z-index, or Shift+Click to multi-select and group.
          </div>
        </div>
      )}
    </aside>
  );
};
