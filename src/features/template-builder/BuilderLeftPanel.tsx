import {
  CalendarHeart,
  Image as ImageIcon,
  Layers,
  MapPin,
  Minus,
  QrCode,
  Sparkles,
  Square,
  Type,
  UserSquare2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { KankotriArtwork } from '../../components/artwork/KankotriArtwork';
import { PageRenderer } from '../../components/common/PageRenderer';
import { SearchInput } from '../../components/common/SearchInput';
import { API_BASE_URL } from '../../services/api/config';
import type { useBuilderLeftPanel } from '../../hooks/useStudioScreens';
import type { CanvasElement } from '../../types';

type LeftTab = 'elements' | 'templates' | 'assets';

export const BuilderLeftPanel: React.FC<ReturnType<typeof useBuilderLeftPanel>> = ({
  activePageId,
  activeTemplate,
  addElementToActivePage,
  updatePage,
  assets,
  events,
  templates,
  openInBuilder,
  notify,
}) => {
  const [tab, setTab] = useState<LeftTab>('elements');
  const [assetSearch, setAssetSearch] = useState('');

  const addQuickElement = (partial: Omit<CanvasElement, 'id'>) => {
    addElementToActivePage(partial);
  };

  const handleDragStart = (e: React.DragEvent, payload: Omit<CanvasElement, 'id'>) => {
    e.dataTransfer.setData('application/kankotri-element', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const basicItems: Array<{
    label: string;
    icon: React.ReactNode;
    element: Omit<CanvasElement, 'id'>;
  }> = [
    {
      label: 'Text',
      icon: <Type className="w-4 h-4" />,
      element: {
        name: 'Text',
        type: 'text',
        x: 60,
        y: 250,
        width: 300,
        height: 44,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: '',
        fontFamily: 'Noto Serif Gujarati',
        fontSize: 22,
        fontWeight: 700,
        color: '#862C43',
        textAlign: 'center',
        lineHeight: 1.35,
      },
    },
    {
      label: 'Image',
      icon: <ImageIcon className="w-4 h-4" />,
      element: {
        name: 'Image Block',
        type: 'image',
        x: 130,
        y: 220,
        width: 160,
        height: 120,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        borderRadius: 8,
        stroke: '#D1A65A',
        strokeWidth: 1.5,
        objectFit: 'cover',
      },
    },
    {
      label: 'Shape',
      icon: <Square className="w-4 h-4" />,
      element: {
        name: 'Card Accent Box',
        type: 'shape',
        shapeKind: 'rect',
        x: 60,
        y: 240,
        width: 300,
        height: 90,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        fill: '#FAF3E4',
        stroke: '#D1A65A',
        strokeWidth: 1.5,
        borderRadius: 8,
      },
    },
    {
      label: 'Divider',
      icon: <Minus className="w-4 h-4" />,
      element: {
        name: 'Filigree Divider',
        type: 'divider',
        artworkKey: 'divider-ornate',
        x: 80,
        y: 280,
        width: 260,
        height: 28,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        color: '#862C43',
        tintColor: '#D1A65A',
      },
    },
    {
      label: 'QR Code',
      icon: <QrCode className="w-4 h-4" />,
      element: {
        name: 'Venue Maps QR',
        type: 'qr',
        x: 168,
        y: 465,
        width: 84,
        height: 84,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        meta: {},
      },
    },
  ];

  const decorativeAssets = assets.filter(
    (asset) =>
      asset.isActive !== false &&
      (asset.fileUrl || asset.artworkKey) &&
      asset.category !== 'Backgrounds' &&
      asset.category !== 'Patterns'
  );
  const specialItems: Array<{
    label: string;
    icon: React.ReactNode;
    element: Omit<CanvasElement, 'id'>;
  }> = [
    {
      label: 'Event List',
      icon: <CalendarHeart className="w-4 h-4" />,
      element: {
        name: 'Wedding Event Schedule',
        type: 'event-list',
        x: 46,
        y: 190,
        width: 328,
        height: 220,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        color: '#862C43',
        tintColor: '#B88B45',
        meta: {
          events: events.slice(0, 3).map((ev) => ({
            title: ev.nameGu,
            date: '',
            time: ev.defaultTime,
          })),
        },
      },
    },
    {
      label: 'Photo Frame',
      icon: <UserSquare2 className="w-4 h-4" />,
      element: {
        name: 'Couple Arch Photo',
        type: 'photo-frame',
        shapeKind: 'circle',
        x: 145,
        y: 165,
        width: 130,
        height: 130,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        stroke: '#D1A65A',
        strokeWidth: 2,
        fill: '#FAF3E4',
      },
    },
    {
      label: 'Location',
      icon: <MapPin className="w-4 h-4" />,
      element: {
        name: 'Wedding Venue Block',
        type: 'location',
        x: 65,
        y: 492,
        width: 290,
        height: 48,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        color: '#862C43',
        meta: {
          venueName: '',
          venueAddress: '',
        },
      },
    },
    {
      label: 'Custom Illustration',
      icon: <Layers className="w-4 h-4" />,
      element: {
        name: 'Mandap Illustration',
        type: 'illustration',
        artworkKey: 'mandap-illustration',
        x: 130,
        y: 380,
        width: 160,
        height: 105,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        color: '#862C43',
        tintColor: '#D1A65A',
      },
    },
  ];

  const filteredAssets = useMemo(() => {
    const q = assetSearch.trim().toLowerCase();
    return q
      ? assets.filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.category.toLowerCase().includes(q) ||
            a.tags.some((t) => t.toLowerCase().includes(q))
        )
      : assets;
  }, [assetSearch, assets]);

  return (
    <aside className="w-[264px] shrink-0 bg-white border-r border-[#E8E5E0] flex flex-col h-full">
      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-[#E8E5E0] bg-[#FAF9F7]">
        {(
          [
            ['elements', 'Elements'],
            ['templates', 'Templates'],
            ['assets', 'Assets'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`py-2.5 text-xs font-medium border-b-2 transition-colors ${
              tab === id
                ? 'border-[#862C43] text-[#862C43] bg-white'
                : 'border-transparent text-[#777481] hover:text-[#252333]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
        {tab === 'elements' && (
          <>
            <p className="text-[11px] text-[#777481]">
              Click or drag an element onto the canvas.
            </p>

            {/* Basic */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#777481] mb-2">
                Basic
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {basicItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.element)}
                    onClick={() => addQuickElement(item.element)}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-md border border-[#E8E5E0] bg-white hover:border-[#862C43] hover:bg-[#FCF9FA] text-xs font-medium text-[#252333] transition-colors text-left"
                  >
                    <span className="text-[#862C43] shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Decorative */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#777481] mb-2">
                Decorative
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {decorativeAssets.map((asset) => {
                  const isBorder = asset.category === 'Borders';
                  const element: Omit<CanvasElement, 'id'> = {
                    name: asset.name,
                    type: 'illustration',
                    ...(asset.artworkKey ? { artworkKey: asset.artworkKey } : {}),
                    ...(asset.fileUrl ? { imageUrl: `${API_BASE_URL}${asset.fileUrl}` } : {}),
                    x: isBorder ? 12 : 140,
                    y: isBorder ? 12 : 180,
                    width: isBorder ? 396 : 130,
                    height: isBorder ? 570 : 130,
                    rotation: 0,
                    opacity: 1,
                    visible: true,
                    locked: false,
                    color: asset.previewAccent,
                    tintColor: asset.previewBg,
                  };
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      draggable
                      onDragStart={(e) => handleDragStart(e, element)}
                      onClick={() => addQuickElement(element)}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-md border border-[#E8E5E0] bg-white hover:border-[#B88B45] hover:bg-[#FDFBF7] text-xs font-medium text-[#252333] transition-colors text-left"
                    >
                      <span
                        className="w-7 h-7 shrink-0 rounded-sm flex items-center justify-center overflow-hidden"
                        style={{ backgroundColor: asset.previewBg }}
                      >
                        {asset.fileUrl ? (
                          <img
                            src={`${API_BASE_URL}${asset.fileUrl}`}
                            alt=""
                            className="w-full h-full object-contain"
                            draggable={false}
                          />
                        ) : asset.artworkKey ? (
                          <KankotriArtwork
                            artworkKey={asset.artworkKey}
                            color={asset.previewAccent}
                            className="w-full h-full"
                          />
                        ) : (
                          <Sparkles className="w-4 h-4 text-[#B88B45]" />
                        )}
                      </span>
                      <span className="truncate">{asset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Special */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#777481] mb-2">
                Special
              </h3>
              <div className="space-y-1.5">
                {specialItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.element)}
                    onClick={() => addQuickElement(item.element)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md border border-[#E8E5E0] bg-white hover:border-[#862C43] hover:bg-[#FCF9FA] text-xs font-medium text-[#252333] transition-colors text-left"
                  >
                    <span className="text-[#862C43] shrink-0">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'templates' && (
          <div className="space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
              Saved Templates
            </div>
            {templates.length === 0 && (
              <p className="rounded-md border border-dashed border-[#D8D3CA] p-3 text-xs text-[#777481]">
                No saved templates yet.
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              {templates.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => openInBuilder(template.id)}
                  className="min-w-0 p-2 rounded-md border border-[#E8E5E0] bg-white hover:border-[#862C43] hover:shadow-sm text-left transition-all"
                >
                  <div className="h-32 rounded bg-[#F4F1EB] border border-[#E8E5E0] flex items-center justify-center overflow-hidden">
                    {template.pages[0] ? (
                      <PageRenderer
                        page={template.pages[0]}
                        scale={Math.min(88 / template.pages[0].width, 120 / template.pages[0].height)}
                      />
                    ) : (
                      <span className="text-[10px] text-[#777481]">No preview</span>
                    )}
                  </div>
                  <div className="mt-2">
                    <div className="text-xs font-semibold text-[#252333] truncate">{template.name}</div>
                    <div className="text-[10px] text-[#777481] mt-0.5 truncate">
                      {template.category} · {template.pages.length} {template.pages.length === 1 ? 'page' : 'pages'}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-[#E8E5E0]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#777481] mb-2">
                Current Document
              </div>
              <div className="text-xs text-[#575461]">
                <strong>{activeTemplate.name}</strong> • {activeTemplate.pages.length} pages
              </div>
            </div>
          </div>
        )}

        {tab === 'assets' && (
          <div className="space-y-3">
            <SearchInput
              value={assetSearch}
              onChange={setAssetSearch}
              placeholder="Search Ganesh, borders..."
              size="sm"
            />
            <div className="grid grid-cols-2 gap-2">
              {filteredAssets.filter((asset) => asset.isActive !== false).map((ast) => (
                <button
                  key={ast.id}
                  type="button"
                  onClick={() => {
                    if (ast.category === 'Backgrounds' || ast.category === 'Patterns') {
                      updatePage(activePageId, {
                        backgroundColor: ast.previewBg,
                        backgroundPattern: ast.fileUrl
                          ? 'none'
                          : ast.category === 'Patterns'
                            ? 'silk'
                            : 'parchment',
                        backgroundImageUrl: ast.fileUrl
                          ? `${API_BASE_URL}${ast.fileUrl}`
                          : undefined,
                      });
                      notify('Background applied', ast.name);
                      return;
                    }
                    if (!ast.fileUrl && !ast.artworkKey) {
                      notify('Asset preview unavailable', ast.name, 'warning');
                      return;
                    }
                    addQuickElement({
                      name: ast.name,
                      type: 'illustration',
                      ...(ast.artworkKey ? { artworkKey: ast.artworkKey } : {}),
                      ...(ast.fileUrl ? { imageUrl: `${API_BASE_URL}${ast.fileUrl}` } : {}),
                      x: ast.category === 'Borders' ? 12 : 140,
                      y: ast.category === 'Borders' ? 12 : 180,
                      width: ast.category === 'Borders' ? 396 : 130,
                      height: ast.category === 'Borders' ? 570 : 130,
                      rotation: 0,
                      opacity: 1,
                      visible: true,
                      locked: false,
                      color: ast.previewAccent,
                      tintColor: '#D1A65A',
                    });
                  }}
                  className="p-2 rounded-md border border-[#E8E5E0] bg-white hover:border-[#862C43] flex flex-col items-center gap-1.5 text-center transition-colors"
                >
                  <div
                    className="w-full h-16 rounded flex items-center justify-center p-1.5"
                    style={{ backgroundColor: ast.previewBg }}
                  >
                    {ast.fileUrl ? (
                      <img
                        src={`${API_BASE_URL}${ast.fileUrl}`}
                        alt={ast.name}
                        className="w-full h-full object-contain"
                        draggable={false}
                      />
                    ) : ast.artworkKey ? (
                      <KankotriArtwork
                        artworkKey={ast.artworkKey}
                        color={ast.previewAccent}
                        className="w-11 h-11"
                      />
                    ) : (
                      <span className="text-[10px] font-medium text-[#575461]">{ast.fileType}</span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-[#252333] line-clamp-1 w-full">
                    {ast.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
