import { Edit3 } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { Dialog } from '../../components/common/Dialog';
import { PageRenderer } from '../../components/common/PageRenderer';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { useTemplatePreviewModal } from '../../hooks/useStudioScreens';
import type { KankotriTemplate } from '../../types';

const PreviewContent: React.FC<{ template: KankotriTemplate }> = ({ template }) => {
  const [pageIdx, setPageIdx] = useState(0);
  const page = template.pages[pageIdx] ?? template.pages[0];

  return (
    <div className="flex flex-col items-center gap-4">
      {template.pages.length > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap justify-center">
          {template.pages.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPageIdx(idx)}
              className={`px-3 py-1 rounded text-xs font-medium border transition-colors ${
                idx === pageIdx
                  ? 'bg-[#862C43] text-white border-[#862C43]'
                  : 'bg-white text-[#575461] border-[#E8E5E0] hover:bg-[#F7F6F3]'
              }`}
            >
              {idx + 1}. {p.name}
            </button>
          ))}
        </div>
      )}

      <div className="p-5 bg-[#F2EFE9] border border-[#E8E5E0] rounded-lg flex items-center justify-center w-full">
        {page && (
          <div className="shadow-md border border-[#DCD7CD] bg-white">
            <PageRenderer page={page} scale={0.78} />
          </div>
        )}
      </div>
    </div>
  );
};

export const TemplatePreviewModal: React.FC<ReturnType<typeof useTemplatePreviewModal>> = ({
  previewTemplate,
  setPreviewTemplate,
  openInBuilder,
}) => {

  if (!previewTemplate) return null;

  return (
    <Dialog
      open={Boolean(previewTemplate)}
      onClose={() => setPreviewTemplate(null)}
      title={previewTemplate.name}
      subtitle={`${previewTemplate.category} • ${previewTemplate.language} • ${previewTemplate.pages.length} pages`}
      maxWidthClass="max-w-3xl"
      footer={
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StatusBadge
              label={previewTemplate.status}
              tone={previewTemplate.status === 'Published' ? 'success' : 'warning'}
              dot
            />
            <StatusBadge
              label={previewTemplate.tier}
              tone={previewTemplate.tier === 'Premium' ? 'gold' : 'neutral'}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPreviewTemplate(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit3 className="w-3.5 h-3.5" />}
              onClick={() => {
                const id = previewTemplate.id;
                setPreviewTemplate(null);
                openInBuilder(id);
              }}
            >
              Open in Template Builder
            </Button>
          </div>
        </div>
      }
    >
      <PreviewContent key={previewTemplate.id} template={previewTemplate} />
    </Dialog>
  );
};
