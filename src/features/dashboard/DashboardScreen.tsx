import {
  ArrowUpRight,
  BookOpen,
  FileUp,
  ImagePlus,
  Layers,
  Plus,
  Sparkles,
} from 'lucide-react';
import React from 'react';
import { PageRenderer } from '../../components/common/PageRenderer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useDashboard } from '../../hooks/useStudioScreens';

export const DashboardScreen: React.FC<ReturnType<typeof useDashboard>> = ({
  templates,
  assets,
  extractionHistory,
  activities,
  categories,
  navigate,
  setCreateModalOpen,
  openInBuilder,
  setPreviewTemplate,
}) => {
  const publishedCount = templates.filter((t) => t.status === 'Published').length;
  const draftCount = templates.filter((t) => t.status === 'Draft').length;
  const premiumCount = templates.filter((t) => t.tier === 'Premium').length;

  const stats = [
    { label: 'Total Templates', value: templates.length, meta: `${categories.length} categories` },
    { label: 'Published', value: publishedCount, meta: 'Live on Android' },
    { label: 'Drafts', value: draftCount, meta: 'In design review' },
    { label: 'Total Assets', value: assets.length, meta: 'Vectors & textures' },
    { label: 'Premium Templates', value: premiumCount, meta: 'Pro tier catalog' },
    { label: 'PDF Imports', value: extractionHistory.length, meta: `${extractionHistory.filter((j) => j.status === 'Needs Review').length} needs review` },
  ];

  const topTemplates = [...templates].sort((a, b) => b.usageCount - a.usageCount).slice(0, 4);
  const monthlyStats = Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date();
    monthDate.setDate(1);
    monthDate.setMonth(monthDate.getMonth() - (5 - index));
    const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
    const monthTemplates = templates.filter((template) => template.createdAt.startsWith(monthKey));
    return {
      month: monthDate.toLocaleString(undefined, { month: 'short' }),
      created: monthTemplates.length,
      published: monthTemplates.filter((template) => template.status === 'Published').length,
    };
  });
  const maxMonthlyTemplates = Math.max(
    1,
    ...monthlyStats.map((month) => Math.max(month.created, month.published))
  );
  const maxCategoryTemplates = Math.max(1, ...categories.map((category) => category.templateCount));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Studio Overview"
        description="Production metrics, recent PDF reconstructions, and active Gujarati Kankotri templates."
        actions={
          <>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<FileUp className="w-4 h-4" />}
              onClick={() => navigate('pdf-import')}
            >
              Import PDF
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setCreateModalOpen(true)}
            >
              Create New Template
            </Button>
          </>
        }
      />

      {/* Compact metric strip */}
      <section aria-label="Platform statistics" className="bg-white border border-[#E8E5E0] rounded-lg grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y md:divide-y-0 md:divide-x divide-[#E8E5E0]">
        {stats.map((stat) => (
          <div key={stat.label} className="px-4 py-3.5">
            <div className="text-[11.5px] font-medium text-[#777481]">{stat.label}</div>
            <div className="text-2xl font-semibold text-[#252333] mt-1 tracking-tight tabular-nums">
              {stat.value}
            </div>
            <div className="text-[11px] text-[#8E8A96] mt-0.5">{stat.meta}</div>
          </div>
        ))}
      </section>

      {/* Quick Actions Bar */}
      <section aria-label="Quick actions" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="flex items-center justify-between p-3.5 bg-white border border-[#E8E5E0] rounded-lg hover:border-[#862C43]/50 transition-colors text-left group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#F6EAEF] text-[#862C43] flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[13px] font-medium text-[#252333]">Create New Template</div>
              <div className="text-[11.5px] text-[#777481]">Scratch or PDF workflow</div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[#9895A1] group-hover:text-[#862C43]" />
        </button>

        <button
          type="button"
          onClick={() => navigate('pdf-import')}
          className="flex items-center justify-between p-3.5 bg-white border border-[#E8E5E0] rounded-lg hover:border-[#862C43]/50 transition-colors text-left group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#FAF3E4] text-[#9A6F2B] flex items-center justify-center shrink-0">
              <FileUp className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[13px] font-medium text-[#252333]">Import PDF</div>
              <div className="text-[11.5px] text-[#777481]">Extract & reconstruct layers</div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[#9895A1] group-hover:text-[#862C43]" />
        </button>

        <button
          type="button"
          onClick={() => navigate('assets')}
          className="flex items-center justify-between p-3.5 bg-white border border-[#E8E5E0] rounded-lg hover:border-[#862C43]/50 transition-colors text-left group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#F2F0EC] text-[#575461] flex items-center justify-center shrink-0">
              <ImagePlus className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[13px] font-medium text-[#252333]">Upload Assets</div>
              <div className="text-[11.5px] text-[#777481]">Ganesh, borders & torans</div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[#9895A1] group-hover:text-[#862C43]" />
        </button>

        <button
          type="button"
          onClick={() => navigate('content-library')}
          className="flex items-center justify-between p-3.5 bg-white border border-[#E8E5E0] rounded-lg hover:border-[#862C43]/50 transition-colors text-left group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#E9F5EF] text-[#27845B] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[13px] font-medium text-[#252333]">Manage Content</div>
              <div className="text-[11.5px] text-[#777481]">Gujarati verses & Tahuko</div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[#9895A1] group-hover:text-[#862C43]" />
        </button>
      </section>

      {/* Main 2-column workspace: Performance & Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 8 cols: Chart + Top Templates */}
        <div className="xl:col-span-8 space-y-5">
          {/* Template Performance Chart */}
          <div className="bg-white border border-[#E8E5E0] rounded-lg p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-[#252333]">Template Creation & Publication</h2>
                <p className="text-xs text-[#777481]">Templates created and currently published, by creation month</p>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-[#777481]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#862C43]" /> Created
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#D1A65A]" /> Published
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
              <div className="md:col-span-8">
                <div className="h-44 flex items-end justify-between gap-3 pt-4 border-b border-[#E8E5E0]">
                  {monthlyStats.map((item) => {
                    const hPct = Math.round((item.created / maxMonthlyTemplates) * 100);
                    const pubPct = Math.round((item.published / maxMonthlyTemplates) * 100);
                    return (
                      <div key={item.month} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <div className="text-[10.5px] font-medium text-[#777481] tabular-nums">
                          {item.created}
                        </div>
                        <div className="w-full max-w-[40px] flex items-end justify-center gap-1 h-28">
                          <div
                            style={{ height: `${hPct}%` }}
                            className="w-4 bg-[#862C43] rounded-t-xs transition-all"
                            title={`${item.month}: ${item.created} templates created`}
                          />
                          <div
                            style={{ height: `${pubPct}%` }}
                            className="w-2.5 bg-[#D1A65A] rounded-t-xs transition-all"
                            title={`${item.month}: ${item.published} published`}
                          />
                        </div>
                        <div className="text-[11px] text-[#777481] pb-1.5">{item.month}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Popular Categories */}
              <div className="md:col-span-4 space-y-2.5">
                <div className="text-xs font-semibold text-[#252333]">Popular Categories</div>
                {categories.slice(0, 4).map((cat) => {
                  const pct = Math.round((cat.templateCount / maxCategoryTemplates) * 100);
                  return (
                    <div key={cat.id} className="space-y-1">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="text-[#252333] font-medium truncate">{cat.name}</span>
                        <span className="text-[#777481] tabular-nums">{cat.templateCount}</span>
                      </div>
                      <div className="h-1.5 bg-[#F2F0EC] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#B88B45] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Most Used Templates Table */}
          <div className="bg-white border border-[#E8E5E0] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E8E5E0] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#252333]">Most Used Templates</h2>
                <p className="text-xs text-[#777481]">Top performing invitations in Festival Poster Maker</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('templates')}>
                View all
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8E5E0] bg-[#FAF9F7] text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
                    <th className="py-2.5 px-4">Template</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Pages</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">App Uses</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE8] text-[12.5px]">
                  {topTemplates.map((tpl) => (
                    <tr key={tpl.id} className="hover:bg-[#FAF9F7] transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="border border-[#E8E5E0] rounded overflow-hidden shadow-2xs shrink-0">
                            {tpl.pages[0] && <PageRenderer page={tpl.pages[0]} scale={0.085} />}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-[#252333] truncate">{tpl.name}</div>
                            <div className="text-[11px] text-[#777481]">{tpl.language}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[#575461]">{tpl.category}</td>
                      <td className="py-2.5 px-3 text-[#575461] tabular-nums">{tpl.pages.length}</td>
                      <td className="py-2.5 px-3">
                        <StatusBadge
                          label={tpl.status}
                          tone={tpl.status === 'Published' ? 'success' : tpl.status === 'Draft' ? 'warning' : 'neutral'}
                          dot
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-[#252333] tabular-nums">
                        {tpl.usageCount.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button variant="ghost" size="xs" onClick={() => setPreviewTemplate(tpl)}>
                            Preview
                          </Button>
                          <Button variant="secondary" size="xs" onClick={() => openInBuilder(tpl.id)}>
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 4 cols: Recent Activity + PDF Queue */}
        <div className="xl:col-span-4 space-y-5">
          <div className="bg-white border border-[#E8E5E0] rounded-lg">
            <div className="px-4 py-3.5 border-b border-[#E8E5E0] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#252333]">Recent Activity</h2>
              <span className="text-[11px] text-[#777481]">Live feed</span>
            </div>
            <div className="divide-y divide-[#F0EDE8]">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="px-4 py-3 flex items-start gap-2.5">
                  <span
                    className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                      act.action === 'Template Published'
                        ? 'bg-[#27845B]'
                        : act.action === 'PDF Imported'
                          ? 'bg-[#B88B45]'
                          : 'bg-[#862C43]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[#252333]">{act.action}</div>
                    <div className="text-xs text-[#575461] truncate">{act.target}</div>
                    <div className="text-[11px] text-[#8E8A96] mt-0.5">
                      {act.actor} • {act.timestamp}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E8E5E0] rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#B88B45]" />
                <h2 className="text-sm font-semibold text-[#252333]">PDF Extraction Queue</h2>
              </div>
              <Button variant="ghost" size="xs" onClick={() => navigate('extraction-history')}>
                History
              </Button>
            </div>
            <div className="space-y-2.5">
              {extractionHistory.slice(0, 3).map((job) => (
                <div
                  key={job.id}
                  className="p-2.5 rounded-md border border-[#E8E5E0] bg-[#FAF9F7] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#252333] truncate">{job.fileName}</div>
                    <div className="text-[11px] text-[#777481]">
                      {job.pageCount} pages • {job.extractedCount} elements
                    </div>
                  </div>
                  <StatusBadge
                    label={job.status}
                    tone={job.status === 'Needs Review' ? 'warning' : 'success'}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
