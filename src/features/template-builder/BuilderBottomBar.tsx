import { Copy, Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { PageRenderer } from '../../components/common/PageRenderer';
import type { useBuilderBottomBar } from '../../hooks/useStudioScreens';

export const BuilderBottomBar: React.FC<ReturnType<typeof useBuilderBottomBar>> = ({
  activeTemplate,
  activePageId,
  setActivePageId,
  setSelectedElementIds,
  addPage,
  duplicatePage,
  deletePage,
  reorderPages,
}) => {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const currentIdx = activeTemplate.pages.findIndex((p) => p.id === activePageId);

  return (
    <div className="h-[104px] bg-white border-t border-[#E8E5E0] px-4 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 overflow-x-auto py-1.5 flex-1">
        {activeTemplate.pages.map((pg, idx) => {
          const active = pg.id === activePageId;
          return (
            <div
              key={pg.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null && dragIdx !== idx) {
                  reorderPages(dragIdx, idx);
                }
                setDragIdx(null);
              }}
              onClick={() => {
                setActivePageId(pg.id);
                setSelectedElementIds([]);
              }}
              className={`group relative flex items-center gap-2 p-1.5 rounded-md border cursor-pointer transition-colors shrink-0 ${
                active
                  ? 'border-[#862C43] bg-[#FCF7F8] ring-1 ring-[#862C43]'
                  : 'border-[#E8E5E0] bg-[#FAF9F7] hover:border-[#C5BFB5]'
              }`}
            >
              <div className="border border-[#DFDAD0] bg-white overflow-hidden">
                <PageRenderer page={pg} scale={0.11} />
              </div>
              <div className="pr-1 max-w-[110px]">
                <div className="text-[11px] font-semibold text-[#252333] truncate">
                  {idx + 1}. {pg.name}
                </div>
                <div className="text-[10px] text-[#777481]">{pg.elements.length} layers</div>
              </div>
            </div>
          );
        })}

        <Button
          variant="secondary"
          size="xs"
          leftIcon={<Plus className="w-3.5 h-3.5" />}
          onClick={addPage}
          className="shrink-0"
        >
          Add Page
        </Button>
      </div>

      <div className="flex items-center gap-2 shrink-0 border-l border-[#E8E5E0] pl-3">
        <span className="text-xs text-[#777481] hidden md:inline">
          Page {currentIdx + 1} of {activeTemplate.pages.length}
        </span>
        <Button
          variant="ghost"
          size="xs"
          title="Duplicate active page"
          onClick={() => duplicatePage(activePageId)}
          leftIcon={<Copy className="w-3.5 h-3.5" />}
        >
          Duplicate
        </Button>
        <Button
          variant="ghost"
          size="xs"
          title="Delete active page"
          onClick={() => deletePage(activePageId)}
          leftIcon={<Trash2 className="w-3.5 h-3.5 text-[#C94C4C]" />}
        >
          Delete
        </Button>
      </div>
    </div>
  );
};
