import { ArrowRight, PenTool } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { Dialog } from '../../components/common/Dialog';
import type { useCreateTemplateModal } from '../../hooks/useStudioScreens';

export const CreateTemplateModal: React.FC<ReturnType<typeof useCreateTemplateModal>> = ({
  createModalOpen,
  setCreateModalOpen,
  createBlankTemplate,
}) => {
  const [templateName, setTemplateName] = useState('');

  const handleScratch = async () => {
    if (await createBlankTemplate(templateName)) setTemplateName('');
  };

  return (
    <Dialog
      open={createModalOpen}
      onClose={() => setCreateModalOpen(false)}
      title="Create New Kankotri Template"
      subtitle="Start a new Gujarati wedding invitation design in the visual template builder."
      maxWidthClass="max-w-lg"
      footer={
        <Button variant="secondary" size="sm" onClick={() => setCreateModalOpen(false)}>
          Cancel
        </Button>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="new-tpl-name" className="block text-xs font-medium text-[#252333] mb-1.5">
            Template Name (optional)
          </label>
          <input
            id="new-tpl-name"
            type="text"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            placeholder="e.g., Surat Rajwadi Bandhej Kankotri"
            className="w-full h-9 px-3 text-[13px] bg-white border border-[#E8E5E0] rounded-md focus:outline-none focus:border-[#862C43]"
          />
        </div>

        <button
          type="button"
          onClick={handleScratch}
          className="w-full p-5 rounded-lg border border-[#E8E5E0] bg-white hover:border-[#862C43] hover:bg-[#FCF9FA] text-left transition-all flex flex-col justify-between gap-4 group"
        >
          <div>
            <div className="w-10 h-10 rounded-md bg-[#F6EAEF] text-[#862C43] flex items-center justify-center mb-3.5">
              <PenTool className="w-5 h-5" />
            </div>
            <h3 className="text-[15px] font-semibold text-[#252333] mt-0.5">
              Create from Scratch
            </h3>
            <p className="text-xs text-[#777481] mt-1.5 leading-relaxed">
              Build a completely new Kankotri using the visual template builder with multi-page
              canvas, Gujarati fonts, and traditional motifs.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#862C43] group-hover:translate-x-0.5 transition-transform">
            Open Visual Builder <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>
      </div>
    </Dialog>
  );
};
