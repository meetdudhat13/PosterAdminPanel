import { MapPin, QrCode, User } from 'lucide-react';
import React from 'react';
import { API_BASE_URL } from '../../services/api/config';
import type { CanvasElement, TemplatePage } from '../../types';
import { KankotriArtwork } from '../artwork/KankotriArtwork';

function resolveMediaUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (/^https?:\/\//i.test(API_BASE_URL)) {
    const origin = new URL(API_BASE_URL).origin;
    return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
  }
  return url;
}

interface PageRendererProps {
  page: TemplatePage;
  scale?: number;
  selectedIds?: string[];
  showGrid?: boolean;
  interactive?: boolean;
  onSelectElement?: (id: string, additive: boolean) => void;
  onElementMouseDown?: (e: React.MouseEvent, el: CanvasElement) => void;
  onResizeMouseDown?: (e: React.MouseEvent, el: CanvasElement, handle: string) => void;
  onRotateMouseDown?: (e: React.MouseEvent, el: CanvasElement) => void;
  onCanvasBackgroundClick?: () => void;
  onDoubleClickElement?: (el: CanvasElement) => void;
}

export const PageRenderer: React.FC<PageRendererProps> = ({
  page,
  scale = 1,
  selectedIds = [],
  showGrid = false,
  interactive = false,
  onSelectElement,
  onElementMouseDown,
  onResizeMouseDown,
  onRotateMouseDown,
  onCanvasBackgroundClick,
  onDoubleClickElement,
}) => {
  const scaledW = Math.round(page.width * scale);
  const scaledH = Math.round(page.height * scale);

  const renderElementContent = (el: CanvasElement) => {
    switch (el.type) {
      case 'text': {
        return (
          <div
            className="w-full h-full select-none flex items-center whitespace-pre-wrap break-words"
            style={{
              fontFamily: el.fontFamily ? `'${el.fontFamily}', 'Noto Sans Gujarati', sans-serif` : undefined,
              fontSize: `${el.fontSize ?? 14}px`,
              fontWeight: el.fontWeight ?? 500,
              color: el.color ?? '#252333',
              textAlign: el.textAlign ?? 'center',
              justifyContent:
                el.textAlign === 'left'
                  ? 'flex-start'
                  : el.textAlign === 'right'
                    ? 'flex-end'
                    : 'center',
              lineHeight: el.lineHeight ?? 1.4,
              letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : undefined,
            }}
          >
            <span className="w-full">{el.text}</span>
          </div>
        );
      }

      case 'illustration':
      case 'divider':
        return el.imageUrl ? (
          <img
            src={resolveMediaUrl(el.imageUrl)}
            alt={el.name}
            className="w-full h-full object-contain"
            draggable={false}
          />
        ) : el.artworkKey ? (
          <KankotriArtwork
            artworkKey={el.artworkKey}
            color={el.color ?? '#862C43'}
            accentColor={el.tintColor ?? '#D1A65A'}
          />
        ) : (
          <div
            className="w-full h-full border border-dashed border-[#B88B45] rounded flex items-center justify-center text-[10px] text-[#777481]"
          >
            {el.name}
          </div>
        );

      case 'shape':
        return (
          <div
            className="w-full h-full"
            style={{
              backgroundColor: el.fill ?? '#F5EDE0',
              border: el.strokeWidth ? `${el.strokeWidth}px solid ${el.stroke ?? '#B88B45'}` : undefined,
              borderRadius:
                el.shapeKind === 'circle'
                  ? '9999px'
                  : el.shapeKind === 'arch'
                    ? '9999px 9999px 4px 4px'
                    : `${el.borderRadius ?? 6}px`,
            }}
          />
        );

      case 'image': {
        const hasExplicitFrame =
          el.stroke !== undefined ||
          el.strokeWidth !== undefined ||
          el.fill !== undefined ||
          el.borderRadius !== undefined;
        return (
          <div
            className="w-full h-full overflow-hidden flex flex-col items-center justify-center"
            style={{
              borderRadius: el.shapeKind === 'circle' ? '9999px' : `${el.borderRadius ?? 0}px`,
              borderStyle: hasExplicitFrame && (el.stroke || el.strokeWidth) ? 'solid' : undefined,
              borderColor: el.stroke,
              borderWidth: el.strokeWidth ?? (el.stroke ? 1 : 0),
              backgroundColor: el.fill ?? (el.imageUrl ? 'transparent' : '#FAF4E8'),
            }}
          >
            {el.imageUrl ? (
              <img
                src={resolveMediaUrl(el.imageUrl)}
                alt={el.name}
                className="w-full h-full"
                style={{ objectFit: el.objectFit ?? 'cover' }}
                draggable={false}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-[#862C43]/70 p-2 text-center border border-dashed border-[#D1A65A] rounded w-full h-full">
                <User className="w-7 h-7 mb-1 opacity-70" />
                <span className="text-[10px] font-medium">Image</span>
              </div>
            )}
          </div>
        );
      }

      case 'photo-frame':
        return (
          <div
            className="w-full h-full overflow-hidden flex flex-col items-center justify-center border"
            style={{
              borderRadius: el.shapeKind === 'circle' ? '9999px' : `${el.borderRadius ?? 8}px`,
              borderColor: el.stroke ?? '#D1A65A',
              borderWidth: el.strokeWidth ?? 2,
              backgroundColor: el.fill ?? '#FAF4E8',
            }}
          >
            {el.imageUrl ? (
              <img
                src={resolveMediaUrl(el.imageUrl)}
                alt={el.name}
                className="w-full h-full"
                style={{ objectFit: el.objectFit ?? 'cover' }}
                draggable={false}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-[#862C43]/70 p-2 text-center">
                <User className="w-7 h-7 mb-1 opacity-70" />
                <span className="text-[10px] font-medium">Couple Photo</span>
              </div>
            )}
          </div>
        );

      case 'qr':
        return (
          <div className="w-full h-full bg-white/95 border border-[#D1A65A] rounded-md p-1.5 flex flex-col items-center justify-center">
            <QrCode className="w-full h-full flex-1 text-[#252333]" strokeWidth={1.6} />
            {el.meta?.qrLabel && (
              <span className="text-[8px] font-medium text-[#575461] mt-0.5 truncate max-w-full">
                {el.meta.qrLabel}
              </span>
            )}
          </div>
        );

      case 'location':
        return (
          <div
            className="w-full h-full rounded-md border px-3 py-1.5 flex items-center justify-center gap-2 text-center"
            style={{
              borderColor: `${el.color ?? '#862C43'}35`,
              backgroundColor: `${el.color ?? '#862C43'}08`,
            }}
          >
            <MapPin className="w-4 h-4 shrink-0" style={{ color: el.color ?? '#862C43' }} />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold font-gujarati truncate" style={{ color: el.color ?? '#862C43' }}>
                {el.meta?.venueName ?? 'શ્રી રાજમહેલ પાર્ટી પ્લોટ'}
              </div>
              <div className="text-[9.5px] font-gujarati text-[#575461] truncate">
                {el.meta?.venueAddress ?? 'સિંધુ ભવન રોડ, અમદાવાદ'}
              </div>
            </div>
          </div>
        );

      case 'event-list': {
        const list = el.meta?.events ?? [
          { title: 'મંડપ મુહૂર્ત', date: '૨૦ ફેબ્રુઆરી', time: 'સવારે ૦૮:૩૦' },
          { title: 'હસ્તમેળાપ', date: '૨૧ ફેબ્રુઆરી', time: 'સવારે ૧૦:૧૫' },
        ];
        return (
          <div className="w-full h-full flex flex-col justify-between gap-1.5 px-2 py-1">
            {list.map((ev, idx) => (
              <div
                key={idx}
                className="rounded px-2.5 py-1.5 border text-center"
                style={{
                  borderColor: `${el.tintColor ?? '#D1A65A'}55`,
                  backgroundColor: 'rgba(255,255,255,0.6)',
                }}
              >
                <div className="text-[11.5px] font-semibold font-gujarati" style={{ color: el.color ?? '#862C43' }}>
                  {ev.title}
                </div>
                <div className="text-[10px] font-gujarati text-[#4B4856]">
                  {ev.date} • {ev.time}
                </div>
              </div>
            ))}
          </div>
        );
      }
    }
  };

  return (
    <div
      style={{ width: `${scaledW}px`, height: `${scaledH}px` }}
      className="relative shrink-0 overflow-hidden select-none"
      onMouseDown={(e) => {
        if (interactive && e.target === e.currentTarget && onCanvasBackgroundClick) {
          onCanvasBackgroundClick();
        }
      }}
    >
      <div
        style={{
          width: `${page.width}px`,
          height: `${page.height}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          backgroundColor: page.backgroundColor,
        }}
        className="relative"
        onMouseDown={(e) => {
          if (interactive && e.target === e.currentTarget && onCanvasBackgroundClick) {
            onCanvasBackgroundClick();
          }
        }}
      >
        {page.backgroundImageUrl && (
          <img
            src={resolveMediaUrl(page.backgroundImageUrl)}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            draggable={false}
          />
        )}
        {/* Subtle paper texture / watermark overlay */}
        {page.backgroundPattern === 'parchment' && (
          <div
            className="absolute inset-0 pointer-events-none opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, rgba(209,166,90,0.08), transparent 55%), radial-gradient(circle at 80% 80%, rgba(134,44,67,0.05), transparent 50%)',
            }}
          />
        )}
        {page.backgroundPattern === 'silk' && (
          <div
            className="absolute inset-0 pointer-events-none opacity-25"
            style={{
              backgroundImage: 'repeating-linear-gradient(45deg, rgba(209,166,90,0.08) 0 1px, transparent 1px 10px)',
            }}
          />
        )}
        {page.backgroundPattern === 'mandala-watermark' && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.06]">
            <div className="w-72 h-72 rounded-full border-4 border-dashed border-[#D1A65A]" />
          </div>
        )}

        {/* Optional alignment grid */}
        {showGrid && (
          <div
            className="absolute inset-0 pointer-events-none z-40"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(134,44,67,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(134,44,67,0.09) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
        )}

        {/* Canvas elements */}
        {page.elements.map((el) => {
          if (!el.visible) return null;
          const isSelected = interactive && selectedIds.includes(el.id);

          return (
            <div
              key={el.id}
              style={{
                left: `${el.x}px`,
                top: `${el.y}px`,
                width: `${el.width}px`,
                height: `${el.height}px`,
                transform: `rotate(${el.rotation}deg)`,
                opacity: el.opacity,
              }}
              className={`absolute ${interactive ? (el.locked ? 'cursor-not-allowed' : 'cursor-move') : 'pointer-events-none'}`}
              onMouseDown={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                onSelectElement?.(el.id, e.shiftKey);
                if (!el.locked) {
                  onElementMouseDown?.(e, el);
                }
              }}
              onDoubleClick={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                onDoubleClickElement?.(el);
              }}
            >
              {renderElementContent(el)}

              {/* Selection bounding box */}
              {isSelected && (
                <div className="absolute inset-0 border-[1.5px] border-[#862C43] pointer-events-none">
                  {!el.locked && (
                    <>
                      {/* 4 corner resize handles */}
                      {['nw', 'ne', 'sw', 'se'].map((handle) => {
                        const pos =
                          handle === 'nw'
                            ? '-top-1.5 -left-1.5 cursor-nwse-resize'
                            : handle === 'ne'
                              ? '-top-1.5 -right-1.5 cursor-nesw-resize'
                              : handle === 'sw'
                                ? '-bottom-1.5 -left-1.5 cursor-nesw-resize'
                                : '-bottom-1.5 -right-1.5 cursor-nwse-resize';
                        return (
                          <div
                            key={handle}
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              onResizeMouseDown?.(e, el, handle);
                            }}
                            className={`pointer-events-auto absolute w-2.5 h-2.5 bg-white border-[1.5px] border-[#862C43] rounded-[2px] ${pos}`}
                          />
                        );
                      })}
                      {/* Rotate knob */}
                      <div
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          onRotateMouseDown?.(e, el);
                        }}
                        title="Drag to rotate"
                        className="pointer-events-auto absolute -top-6 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white border-[1.5px] border-[#862C43] cursor-grab"
                      />
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-px h-2.5 bg-[#862C43]" />
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
