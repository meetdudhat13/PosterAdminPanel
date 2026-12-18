import {
  Copy,
  Grid,
  Maximize2,
  Ruler,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/common/Button';
import { PageRenderer } from '../../components/common/PageRenderer';
import type {
  useBuilderBottomBar,
  useBuilderLeftPanel,
  useBuilderRightPanel,
  useTemplateBuilderScreen,
} from '../../hooks/useStudioScreens';
import type { CanvasElement } from '../../types';
import { BuilderBottomBar } from './BuilderBottomBar';
import { BuilderLeftPanel } from './BuilderLeftPanel';
import { BuilderRightPanel } from './BuilderRightPanel';

type DragMode =
  | { kind: 'move'; id: string; startX: number; startY: number; origX: number; origY: number }
  | {
      kind: 'resize';
      id: string;
      handle: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
    }
  | { kind: 'rotate'; id: string; centerX: number; centerY: number };

type TemplateBuilderScreenProps = ReturnType<typeof useTemplateBuilderScreen> & {
  leftPanelProps: ReturnType<typeof useBuilderLeftPanel>;
  bottomBarProps: ReturnType<typeof useBuilderBottomBar>;
  rightPanelProps: ReturnType<typeof useBuilderRightPanel>;
};

export const TemplateBuilderScreen: React.FC<TemplateBuilderScreenProps> = ({
  activeTemplate,
  activePageId,
  selectedElementIds,
  setSelectedElementIds,
  addElementToActivePage,
  updateElement,
  deleteElements,
  duplicateElement,
  undo,
  redo,
  leftPanelProps,
  bottomBarProps,
  rightPanelProps,
}) => {

  const [zoom, setZoom] = useState(0.9);
  const [showGrid, setShowGrid] = useState(false);
  const [showRulers, setShowRulers] = useState(true);
  const [alignGuide, setAlignGuide] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const dragRef = useRef<DragMode | null>(null);
  const canvasBoxRef = useRef<HTMLDivElement>(null);
  const canvasStageRef = useRef<HTMLDivElement>(null);

  const page = activeTemplate.pages.find((p) => p.id === activePageId) ?? activeTemplate.pages[0];

  const computeFitZoom = React.useCallback(() => {
    if (!page) return 0.9;
    const stage = canvasStageRef.current;
    const availW = stage ? Math.max(240, stage.clientWidth - 96) : 720;
    const availH = stage ? Math.max(240, stage.clientHeight - 96) : 540;
    const fit = Math.min(availW / Math.max(page.width, 1), availH / Math.max(page.height, 1), 1.0);
    return Math.max(0.25, Number(fit.toFixed(2)));
  }, [page]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setZoom(computeFitZoom());
    });
    return () => window.cancelAnimationFrame(rafId);
    // Re-fit when switching template or page dimensions change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTemplate.id, page?.id, page?.width, page?.height]);

  useEffect(() => {
    const stage = canvasStageRef.current;
    if (!stage) return;

    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      setZoom((current) =>
        Math.min(
          2,
          Math.max(0.2, Number((current + (event.deltaY < 0 ? 0.05 : -0.05)).toFixed(2)))
        )
      );
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, []);

  // Keyboard shortcuts for design workstation productivity
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedElementIds[0]) {
        e.preventDefault();
        duplicateElement(selectedElementIds[0]);
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementIds.length > 0) {
        e.preventDefault();
        deleteElements(selectedElementIds);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteElements, duplicateElement, redo, selectedElementIds, undo]);

  // Global mouse move / up for drag, resize, rotate
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const mode = dragRef.current;
      if (!mode || !page) return;

      if (mode.kind === 'move') {
        const dx = (e.clientX - mode.startX) / zoom;
        const dy = (e.clientY - mode.startY) / zoom;
        let nextX = Math.round(mode.origX + dx);
        let nextY = Math.round(mode.origY + dy);

        const el = page.elements.find((item) => item.id === mode.id);
        if (el) {
          const elCenterX = nextX + el.width / 2;
          const elCenterY = nextY + el.height / 2;
          const pageCenterX = page.width / 2;
          const pageCenterY = page.height / 2;
          const snapX = Math.abs(elCenterX - pageCenterX) < 6;
          const snapY = Math.abs(elCenterY - pageCenterY) < 6;
          if (snapX) nextX = Math.round(pageCenterX - el.width / 2);
          if (snapY) nextY = Math.round(pageCenterY - el.height / 2);
          setAlignGuide({ x: snapX, y: snapY });
        }

        updateElement(mode.id, { x: nextX, y: nextY }, false);
      } else if (mode.kind === 'resize') {
        const dx = (e.clientX - mode.startX) / zoom;
        const dy = (e.clientY - mode.startY) / zoom;
        let x = mode.origX;
        let y = mode.origY;
        let width = mode.origW;
        let height = mode.origH;

        if (mode.handle.includes('e')) width = Math.max(24, Math.round(mode.origW + dx));
        if (mode.handle.includes('s')) height = Math.max(20, Math.round(mode.origH + dy));
        if (mode.handle.includes('w')) {
          const nextW = Math.max(24, Math.round(mode.origW - dx));
          x = Math.round(mode.origX + (mode.origW - nextW));
          width = nextW;
        }
        if (mode.handle.includes('n')) {
          const nextH = Math.max(20, Math.round(mode.origH - dy));
          y = Math.round(mode.origY + (mode.origH - nextH));
          height = nextH;
        }
        updateElement(mode.id, { x, y, width, height }, false);
      } else if (mode.kind === 'rotate') {
        const angle =
          Math.atan2(e.clientY - mode.centerY, e.clientX - mode.centerX) * (180 / Math.PI) + 90;
        updateElement(mode.id, { rotation: Math.round(angle) }, false);
      }
    };

    const onMouseUp = () => {
      if (dragRef.current) {
        dragRef.current = null;
        setAlignGuide({ x: false, y: false });
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [page, updateElement, zoom]);

  const handleElementMouseDown = (e: React.MouseEvent, el: CanvasElement) => {
    dragRef.current = {
      kind: 'move',
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
    };
  };

  const handleResizeMouseDown = (e: React.MouseEvent, el: CanvasElement, handle: string) => {
    dragRef.current = {
      kind: 'resize',
      id: el.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
      origW: el.width,
      origH: el.height,
    };
  };

  const handleRotateMouseDown = (_e: React.MouseEvent, el: CanvasElement) => {
    const rect = canvasBoxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const centerX = rect.left + (el.x + el.width / 2) * zoom;
    const centerY = rect.top + (el.y + el.height / 2) * zoom;
    dragRef.current = { kind: 'rotate', id: el.id, centerX, centerY };
  };

  const handleDropElement = (e: React.DragEvent) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/kankotri-element');
    if (!raw || !canvasBoxRef.current) return;
    try {
      const payload = JSON.parse(raw) as Omit<CanvasElement, 'id'>;
      const rect = canvasBoxRef.current.getBoundingClientRect();
      const dropX = Math.round((e.clientX - rect.left) / zoom - payload.width / 2);
      const dropY = Math.round((e.clientY - rect.top) / zoom - payload.height / 2);
      addElementToActivePage({
        ...payload,
        x: Math.max(0, Math.min((page?.width ?? 420) - 30, dropX)),
        y: Math.max(0, Math.min((page?.height ?? 594) - 30, dropY)),
      });
    } catch {
      // ignore invalid drag payload
    }
  };

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col overflow-hidden bg-[#EFEDE8]">
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT PANEL */}
        <BuilderLeftPanel {...leftPanelProps} />

        {/* CENTER WORKSPACE */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {/* Canvas Toolbar */}
          <div className="h-10 bg-white border-b border-[#E8E5E0] px-3 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setZoom((z) => Math.max(0.2, Number((z - 0.1).toFixed(2))))}
                title="Zoom out"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </Button>
              <span className="text-xs font-medium text-[#252333] w-11 text-center tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.1).toFixed(2))))}
                title="Zoom in"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setZoom(computeFitZoom())}
                title="Fit to screen"
                leftIcon={<Maximize2 className="w-3.5 h-3.5" />}
              >
                Fit
              </Button>
              <div className="w-px h-4 bg-[#E8E5E0] mx-1" />
              <Button
                variant={showGrid ? 'accent' : 'ghost'}
                size="xs"
                onClick={() => setShowGrid((g) => !g)}
                title="Toggle alignment grid"
                leftIcon={<Grid className="w-3.5 h-3.5" />}
              >
                Grid
              </Button>
              <Button
                variant={showRulers ? 'secondary' : 'ghost'}
                size="xs"
                onClick={() => setShowRulers((r) => !r)}
                title="Toggle rulers"
                leftIcon={<Ruler className="w-3.5 h-3.5" />}
              >
                Rulers
              </Button>
            </div>

            <div className="flex items-center gap-1.5">
              {selectedElementIds.length > 0 ? (
                <>
                  <span className="text-[11px] text-[#777481] mr-1">
                    {selectedElementIds.length} selected
                  </span>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => duplicateElement(selectedElementIds[0])}
                    leftIcon={<Copy className="w-3.5 h-3.5" />}
                  >
                    Duplicate
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => deleteElements(selectedElementIds)}
                    leftIcon={<Trash2 className="w-3.5 h-3.5 text-[#C94C4C]" />}
                  >
                    Delete
                  </Button>
                </>
              ) : (
                <span className="text-[11px] text-[#777481]">
                  {page?.width} × {page?.height} px • Click element to edit
                </span>
              )}
            </div>
          </div>

          {/* Scrollable Canvas Stage */}
          <div
            ref={canvasStageRef}
            className="flex-1 min-h-0 overflow-auto canvas-checker flex items-start justify-center p-8 relative"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedElementIds([]);
              }
            }}
          >
            {page && (
              <div className="relative flex flex-col items-start">
                {/* Horizontal ruler */}
                {showRulers && (
                  <div
                    style={{ width: `${Math.round(page.width * zoom)}px` }}
                    className="h-4 ml-4 bg-white/90 border-t border-x border-[#D8D3CA] flex items-end justify-between px-1 text-[9px] text-[#8E8A96] select-none"
                  >
                    <span>0</span>
                    <span>{Math.round(page.width / 2)}</span>
                    <span>{page.width}px</span>
                  </div>
                )}

                <div className="flex">
                  {/* Vertical ruler */}
                  {showRulers && (
                    <div
                      style={{ height: `${Math.round(page.height * zoom)}px` }}
                      className="w-4 bg-white/90 border-l border-y border-[#D8D3CA] flex flex-col justify-between py-1 items-center text-[8px] text-[#8E8A96] select-none"
                    >
                      <span>0</span>
                      <span>{Math.round(page.height / 2)}</span>
                      <span>{page.height}</span>
                    </div>
                  )}

                  {/* Actual Invitation Design Canvas */}
                  <div
                    ref={canvasBoxRef}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDropElement}
                    className="relative shadow-lg border border-[#D4CFC5] bg-white"
                  >
                    <PageRenderer
                      page={page}
                      scale={zoom}
                      selectedIds={selectedElementIds}
                      showGrid={showGrid}
                      interactive
                      onSelectElement={(id, additive) => {
                        if (additive) {
                          setSelectedElementIds(
                            selectedElementIds.includes(id)
                              ? selectedElementIds.filter((x) => x !== id)
                              : [...selectedElementIds, id]
                          );
                        } else {
                          setSelectedElementIds([id]);
                        }
                      }}
                      onElementMouseDown={handleElementMouseDown}
                      onResizeMouseDown={handleResizeMouseDown}
                      onRotateMouseDown={handleRotateMouseDown}
                      onCanvasBackgroundClick={() => setSelectedElementIds([])}
                    />

                    {/* Dynamic center alignment snap guides */}
                    {alignGuide.x && (
                      <div className="absolute top-0 bottom-0 left-1/2 w-px bg-[#862C43] pointer-events-none z-50" />
                    )}
                    {alignGuide.y && (
                      <div className="absolute left-0 right-0 top-1/2 h-px bg-[#862C43] pointer-events-none z-50" />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* BOTTOM PANEL: PAGE MANAGEMENT */}
          <BuilderBottomBar {...bottomBarProps} />
        </div>

        {/* RIGHT PANEL */}
        <BuilderRightPanel {...rightPanelProps} />
      </div>
    </div>
  );
};
