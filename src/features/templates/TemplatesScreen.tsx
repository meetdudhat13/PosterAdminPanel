import {
  Archive,
  Copy,
  Edit3,
  Eye,
  FileUp,
  LayoutGrid,
  List,
  MoreVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Button } from '../../components/common/Button';
import { Dropdown } from '../../components/common/Dropdown';
import { EmptyState } from '../../components/common/EmptyState';
import { PageRenderer } from '../../components/common/PageRenderer';
import { SearchInput } from '../../components/common/SearchInput';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useTemplatesScreen } from '../../hooks/useStudioScreens';
import type { KankotriTemplate } from '../../types';

interface TemplatesScreenProps {
  onlyMine?: boolean;
}

type TabFilter = 'All' | 'Draft' | 'Published' | 'Archived' | 'Premium';
type SortKey = 'latest' | 'oldest' | 'popular';

export const TemplatesScreen: React.FC<TemplatesScreenProps & ReturnType<typeof useTemplatesScreen>> = ({
  onlyMine = false,
  templates,
  globalSearch,
  navigate,
  setCreateModalOpen,
  openInBuilder,
  setPreviewTemplate,
  duplicateTemplate,
  archiveTemplate,
  deleteTemplate,
  askConfirm,
  users,
}) => {
  const currentUser = users.find((user) => user.status === 'Active') ?? users[0];
  const ownedTemplates = onlyMine
    ? templates.filter((template) => template.author === currentUser?.name)
    : templates;

  const [activeTab, setActiveTab] = useState<TabFilter>('All');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [styleFilter, setStyleFilter] = useState('All');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [pageCountFilter, setPageCountFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<SortKey>('latest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(templates.map((t) => t.category)))],
    [templates]
  );
  const styles = useMemo(
    () => ['All', ...Array.from(new Set(templates.map((t) => t.style)))],
    [templates]
  );

  const filtered = useMemo(() => {
    const query = (search || globalSearch).trim().toLowerCase();
    return ownedTemplates
      .filter((t) => {
        if (activeTab === 'Draft') return t.status === 'Draft';
        if (activeTab === 'Published') return t.status === 'Published';
        if (activeTab === 'Archived') return t.status === 'Archived';
        if (activeTab === 'Premium') return t.tier === 'Premium';
        return true;
      })
      .filter((t) => (categoryFilter === 'All' ? true : t.category === categoryFilter))
      .filter((t) => (styleFilter === 'All' ? true : t.style === styleFilter))
      .filter((t) => (languageFilter === 'All' ? true : t.language === languageFilter))
      .filter((t) => {
        if (pageCountFilter === '1') return t.pages.length === 1;
        if (pageCountFilter === '2+') return t.pages.length >= 2;
        return true;
      })
      .filter((t) => (statusFilter === 'All' ? true : t.status === statusFilter))
      .filter((t) =>
        query
          ? t.name.toLowerCase().includes(query) ||
            t.category.toLowerCase().includes(query) ||
            t.tags.some((tag) => tag.toLowerCase().includes(query))
          : true
      )
      .sort((a, b) => {
        if (sortBy === 'popular') return b.usageCount - a.usageCount;
        if (sortBy === 'oldest') return a.updatedAt.localeCompare(b.updatedAt);
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [
    ownedTemplates,
    activeTab,
    categoryFilter,
    styleFilter,
    languageFilter,
    pageCountFilter,
    statusFilter,
    search,
    globalSearch,
    sortBy,
  ]);

  const confirmDelete = (tpl: KankotriTemplate) => {
    askConfirm({
      title: 'Delete template?',
      message: `Are you sure you want to permanently delete "${tpl.name}"? This action cannot be undone.`,
      confirmLabel: 'Delete Template',
      danger: true,
      onConfirm: () => deleteTemplate(tpl.id),
    });
  };

  const tabs: { id: TabFilter; label: string; count: number }[] = [
    { id: 'All', label: 'All Templates', count: ownedTemplates.length },
    { id: 'Draft', label: 'Drafts', count: ownedTemplates.filter((t) => t.status === 'Draft').length },
    { id: 'Published', label: 'Published', count: ownedTemplates.filter((t) => t.status === 'Published').length },
    { id: 'Archived', label: 'Archived', count: ownedTemplates.filter((t) => t.status === 'Archived').length },
    { id: 'Premium', label: 'Premium', count: ownedTemplates.filter((t) => t.tier === 'Premium').length },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title={onlyMine ? 'My Designs' : 'Templates'}
        description={
          onlyMine
            ? `Kankotri designs created by ${currentUser?.name ?? 'the current user'}.`
            : 'Manage, create and publish Gujarati wedding invitation templates.'
        }
        actions={
          <>
            <Button
              variant="secondary"
              leftIcon={<FileUp className="w-4 h-4" />}
              onClick={() => navigate('pdf-import')}
            >
              Import PDF
            </Button>
            <Button
              variant="primary"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setCreateModalOpen(true)}
            >
              Create New Template
            </Button>
          </>
        }
      />

      {/* Tabs + View mode */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-white border border-[#E8E5E0] p-1 rounded-md overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#862C43] text-white'
                  : 'text-[#575461] hover:bg-[#F7F6F3]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10.5px] px-1.5 py-0.2 rounded-full ${
                  activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-[#F2F0EC] text-[#777481]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="inline-flex items-center bg-white border border-[#E8E5E0] rounded-md p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            title="Grid view"
            aria-label="Grid view"
            className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-[#F2F0EC] text-[#252333]' : 'text-[#777481]'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            title="List view"
            aria-label="List view"
            className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-[#F2F0EC] text-[#252333]' : 'text-[#777481]'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="bg-white border border-[#E8E5E0] rounded-lg p-3 flex flex-wrap items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by template name or tag..."
          size="sm"
          className="w-full sm:w-56"
        />

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md text-[#252333] focus:outline-none focus:border-[#862C43]"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              Category: {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by design style"
          value={styleFilter}
          onChange={(e) => setStyleFilter(e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md text-[#252333] focus:outline-none focus:border-[#862C43]"
        >
          {styles.map((s) => (
            <option key={s} value={s}>
              Style: {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by language"
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md text-[#252333] focus:outline-none focus:border-[#862C43]"
        >
          <option value="All">Language: All</option>
          <option value="Gujarati">Gujarati</option>
          <option value="Gujarati + English">Gujarati + English</option>
          <option value="English">English</option>
        </select>

        <select
          aria-label="Filter by page count"
          value={pageCountFilter}
          onChange={(e) => setPageCountFilter(e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md text-[#252333] focus:outline-none focus:border-[#862C43]"
        >
          <option value="All">Pages: Any</option>
          <option value="1">Single Page (1)</option>
          <option value="2+">Multi-page (2+)</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md text-[#252333] focus:outline-none focus:border-[#862C43]"
        >
          <option value="All">Status: All</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
          <option value="Archived">Archived</option>
        </select>

        <select
          aria-label="Sort templates"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md text-[#252333] ml-auto focus:outline-none focus:border-[#862C43]"
        >
          <option value="latest">Sort: Latest updated</option>
          <option value="oldest">Sort: Oldest updated</option>
          <option value="popular">Sort: Most popular</option>
        </select>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<LayoutGrid className="w-5 h-5" />}
          title="No matching Kankotri templates"
          description="Adjust your filters or create a new Gujarati wedding invitation template."
          action={
            <Button variant="primary" size="sm" onClick={() => setCreateModalOpen(true)}>
              Create New Template
            </Button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="relative bg-white border border-[#E8E5E0] rounded-lg flex flex-col group hover:z-10 hover:border-[#C9C4BA] transition-colors"
            >
              {/* Thumbnail stage */}
              <div className="h-56 shrink-0 bg-[#F2EFE9] p-3 flex items-center justify-center relative border-b border-[#E8E5E0]">
                {tpl.pages[0] && (
                  <div
                    className="shadow-sm border border-[#E2DDD4] bg-white rounded-xs overflow-hidden"
                    style={{
                      width: `${tpl.pages[0].width * Math.min(0.42, 176 / tpl.pages[0].width, 192 / tpl.pages[0].height)}px`,
                      height: `${tpl.pages[0].height * Math.min(0.42, 176 / tpl.pages[0].width, 192 / tpl.pages[0].height)}px`,
                    }}
                  >
                    <PageRenderer
                      page={tpl.pages[0]}
                      scale={Math.min(0.42, 176 / tpl.pages[0].width, 192 / tpl.pages[0].height)}
                    />
                  </div>
                )}
                {/* Top badges */}
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <StatusBadge
                    label={tpl.tier}
                    tone={tpl.tier === 'Premium' ? 'gold' : 'neutral'}
                  />
                </div>

                {/* Hover quick action overlay */}
                <div className="absolute inset-0 bg-[#252333]/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="xs"
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                    onClick={() => setPreviewTemplate(tpl)}
                  >
                    Preview
                  </Button>
                  <Button
                    variant="primary"
                    size="xs"
                    leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                    onClick={() => openInBuilder(tpl.id)}
                  >
                    Edit
                  </Button>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[13.5px] font-semibold text-[#252333] leading-snug truncate">
                      {tpl.name}
                    </h3>
                    <Dropdown
                      trigger={
                        <button
                          type="button"
                          aria-label={`Actions for ${tpl.name}`}
                          className="p-1 rounded text-[#777481] hover:text-[#252333] hover:bg-[#F7F6F3]"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                      }
                      items={[
                        { label: 'Edit in Builder', icon: <Edit3 className="w-3.5 h-3.5" />, onClick: () => openInBuilder(tpl.id) },
                        { label: 'Preview', icon: <Eye className="w-3.5 h-3.5" />, onClick: () => setPreviewTemplate(tpl) },
                        { label: 'Duplicate', icon: <Copy className="w-3.5 h-3.5" />, onClick: () => duplicateTemplate(tpl.id) },
                        {
                          label: tpl.status === 'Archived' ? 'Restore to Draft' : 'Archive',
                          icon: <Archive className="w-3.5 h-3.5" />,
                          onClick: () => archiveTemplate(tpl.id),
                        },
                        { label: 'Delete', icon: <Trash2 className="w-3.5 h-3.5" />, danger: true, onClick: () => confirmDelete(tpl) },
                      ]}
                    />
                  </div>
                  <div className="text-[11.5px] text-[#777481] mt-0.5">
                    {tpl.category} • {tpl.pages.length} {tpl.pages.length === 1 ? 'page' : 'pages'}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#F0EDE8]">
                  <StatusBadge
                    label={tpl.status}
                    tone={tpl.status === 'Published' ? 'success' : tpl.status === 'Draft' ? 'warning' : 'neutral'}
                    dot
                  />
                  <span className="text-[11px] text-[#8E8A96]">{tpl.updatedAt.slice(0, 10)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E8E5E0] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8E5E0] bg-[#FAF9F7] text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
                <th className="py-2.5 px-4">Template</th>
                <th className="py-2.5 px-3">Category & Style</th>
                <th className="py-2.5 px-3">Pages</th>
                <th className="py-2.5 px-3">Tier</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Updated</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE8] text-[12.5px]">
              {filtered.map((tpl) => (
                <tr key={tpl.id} className="hover:bg-[#FAF9F7]">
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-[4.5rem] border border-[#E8E5E0] rounded overflow-hidden shrink-0 flex items-center justify-center bg-[#F2EFE9]">
                        {tpl.pages[0] && (
                          <PageRenderer
                            page={tpl.pages[0]}
                            scale={Math.min(44 / tpl.pages[0].width, 68 / tpl.pages[0].height)}
                          />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-[#252333]">{tpl.name}</div>
                        <div className="text-[11px] text-[#777481]">{tpl.language} • {tpl.sourceType}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-[#575461]">
                    {tpl.category} <span className="text-[#9895A1]">/ {tpl.style}</span>
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-[#575461]">{tpl.pages.length}</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge label={tpl.tier} tone={tpl.tier === 'Premium' ? 'gold' : 'neutral'} />
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge
                      label={tpl.status}
                      tone={tpl.status === 'Published' ? 'success' : tpl.status === 'Draft' ? 'warning' : 'neutral'}
                      dot
                    />
                  </td>
                  <td className="py-2.5 px-3 text-[#777481] text-xs">{tpl.updatedAt}</td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button variant="ghost" size="xs" onClick={() => setPreviewTemplate(tpl)} title="Preview">
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="xs" onClick={() => duplicateTemplate(tpl.id)} title="Duplicate">
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="xs" onClick={() => archiveTemplate(tpl.id)} title="Archive">
                        <Archive className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="xs" onClick={() => confirmDelete(tpl)} title="Delete">
                        <Trash2 className="w-3.5 h-3.5 text-[#C94C4C]" />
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
      )}
    </div>
  );
};
