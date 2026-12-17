import { ArrowUpRight, FileText, FileUp, PenTool } from 'lucide-react';
import React from 'react';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useExtractionHistoryScreen } from '../../hooks/useStudioScreens';

export const ExtractionHistoryScreen: React.FC<ReturnType<typeof useExtractionHistoryScreen>> = ({
  extractionHistory,
  navigate,
  openHistoryJobForReview,
  openInBuilder,
}) => {

  return (
    <div className="space-y-5">
      <PageHeader
        title="Extraction History"
        description="Audit imported Kankotri PDFs, OCR confidence alerts, and reconstructed templates."
        actions={
          <Button
            variant="primary"
            leftIcon={<FileUp className="w-4 h-4" />}
            onClick={() => navigate('pdf-import')}
          >
            New PDF Import
          </Button>
        }
      />

      <div className="bg-white border border-[#E8E5E0] rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E8E5E0] bg-[#FAF9F7] text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
              <th className="py-2.5 px-4">PDF File</th>
              <th className="py-2.5 px-3">Pages</th>
              <th className="py-2.5 px-3">Extracted</th>
              <th className="py-2.5 px-3">OCR Blocks</th>
              <th className="py-2.5 px-3">Unknown</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Imported At</th>
              <th className="py-2.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EDE8] text-[12.5px]">
            {extractionHistory.map((job) => (
              <tr key={job.id} className="hover:bg-[#FAF9F7]">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-[#F6EAEF] text-[#862C43] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-[#252333]">{job.fileName}</div>
                      <div className="text-[11px] text-[#777481]">{job.fileSize}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3 tabular-nums text-[#575461]">{job.pageCount}</td>
                <td className="py-3 px-3 tabular-nums text-[#252333] font-medium">{job.extractedCount}</td>
                <td className="py-3 px-3 tabular-nums text-[#575461]">{job.ocrCount}</td>
                <td className="py-3 px-3 tabular-nums text-[#575461]">{job.unknownCount}</td>
                <td className="py-3 px-3">
                  <StatusBadge
                    label={job.status}
                    tone={job.status === 'Needs Review' ? 'warning' : 'success'}
                    dot
                  />
                </td>
                <td className="py-3 px-3 text-xs text-[#777481]">{job.uploadedAt}</td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      size="xs"
                      rightIcon={<ArrowUpRight className="w-3 h-3" />}
                      onClick={() => openHistoryJobForReview(job)}
                    >
                      Inspect
                    </Button>
                    {job.reconstructedTemplateId && (
                      <Button
                        variant="primary"
                        size="xs"
                        leftIcon={<PenTool className="w-3 h-3" />}
                        onClick={() => openInBuilder(job.reconstructedTemplateId!)}
                      >
                        Builder
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
