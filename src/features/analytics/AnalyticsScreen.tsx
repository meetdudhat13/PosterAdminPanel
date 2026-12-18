import React from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useAnalyticsScreen } from '../../hooks/useStudioScreens';

export const AnalyticsScreen: React.FC<ReturnType<typeof useAnalyticsScreen>> = ({
  templates,
}) => {
  const totalUses = templates.reduce((acc, template) => acc + template.usageCount, 0);
  const publishedCount = templates.filter((template) => template.status === 'Published').length;
  const draftCount = templates.filter((template) => template.status === 'Draft').length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Studio Analytics"
        description="Track Gujarati Kankotri template adoption and library composition."
      />

      <div className="bg-white border border-[#E8E5E0] rounded-lg grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E8E5E0]">
        <div className="p-4">
          <div className="text-xs text-[#777481]">Total App Customizations</div>
          <div className="text-2xl font-semibold text-[#252333] mt-1 tabular-nums">
            {totalUses.toLocaleString()}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#777481]">Published Templates</div>
          <div className="text-2xl font-semibold text-[#252333] mt-1 tabular-nums">
            {publishedCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#777481]">Draft Templates</div>
          <div className="text-2xl font-semibold text-[#252333] mt-1 tabular-nums">
            {draftCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#777481]">Multi-Page Templates</div>
          <div className="text-2xl font-semibold text-[#252333] mt-1 tabular-nums">
            {templates.filter((template) => template.pages.length > 1).length} / {templates.length}
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E8E5E0] rounded-lg p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[#252333]">Usage Breakdown by Template</h2>
        <div className="space-y-3">
          {[...templates]
            .sort((a, b) => b.usageCount - a.usageCount)
            .map((template) => {
              const percentage = totalUses
                ? Math.round((template.usageCount / totalUses) * 100)
                : 0;
              return (
                <div key={template.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#252333]">
                      {template.name}{' '}
                      <span className="text-[#777481] font-normal">({template.category})</span>
                    </span>
                    <span className="text-[#575461] tabular-nums">
                      {template.usageCount.toLocaleString()} ({percentage}%)
                    </span>
                  </div>
                  <div className="h-2 bg-[#F2F0EC] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#862C43] rounded-full"
                      style={{ width: `${Math.max(4, percentage)}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
