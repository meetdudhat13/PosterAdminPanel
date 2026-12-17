import { Copy, Edit3, Eye, Plus, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Button } from '../../components/common/Button';
import { Dialog } from '../../components/common/Dialog';
import { EmptyState } from '../../components/common/EmptyState';
import { SearchInput } from '../../components/common/SearchInput';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useContentLibraryScreen } from '../../hooks/useStudioScreens';
import type { ContentCategory, GujaratiContentItem } from '../../types';

const CONTENT_CATEGORIES: ContentCategory[] = [
  'Ganesh Vandana',
  'Wedding Invitation',
  'Family Invitation',
  'Wedding Blessings',
  'Tahuko',
  'Closing Messages',
  'Event Names',
  'Reception Messages',
];

export const GujaratiContentScreen: React.FC<ReturnType<typeof useContentLibraryScreen>> = ({
  contents,
  addContent,
  updateContent,
  duplicateContent,
  deleteContent,
  askConfirm,
  notify,
  globalSearch,
}) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [styleFilter, setStyleFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GujaratiContentItem | null>(null);
  const [previewItem, setPreviewItem] = useState<GujaratiContentItem | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formGu, setFormGu] = useState('');
  const [formTranslit, setFormTranslit] = useState('');
  const [formEn, setFormEn] = useState('');
  const [formCat, setFormCat] = useState<ContentCategory>('Tahuko');
  const [formStyle, setFormStyle] = useState<GujaratiContentItem['writingStyle']>('Traditional');
  const [formTags, setFormTags] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const openNew = () => {
    setEditingItem(null);
    setFormTitle('');
    setFormGu('');
    setFormTranslit('');
    setFormEn('');
    setFormCat('Tahuko');
    setFormStyle('Traditional');
    setFormTags('');
    setModalOpen(true);
  };

  const openEdit = (item: GujaratiContentItem) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormGu(item.gujaratiText);
    setFormTranslit(item.transliteration);
    setFormEn(item.englishTranslation);
    setFormCat(item.category);
    setFormStyle(item.writingStyle);
    setFormTags(item.tags.join(', '));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const payload = {
      title: formTitle.trim(),
      gujaratiText: formGu.trim(),
      transliteration: formTranslit.trim(),
      englishTranslation: formEn.trim(),
      category: formCat,
      writingStyle: formStyle,
      tags: formTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      if (editingItem) {
        await updateContent(editingItem.id, payload);
      } else {
        await addContent(payload);
      }
      setModalOpen(false);
    } catch (error) {
      notify(
        'Could not save content',
        error instanceof Error ? error.message : 'Please try again.',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return contents
      .filter((c) => (catFilter === 'All' ? true : c.category === catFilter))
      .filter((c) => (styleFilter === 'All' ? true : c.writingStyle === styleFilter))
      .filter((c) =>
        q
          ? c.title.toLowerCase().includes(q) ||
            c.gujaratiText.toLowerCase().includes(q) ||
            c.englishTranslation.toLowerCase().includes(q)
          : true
      );
  }, [catFilter, contents, globalSearch, search, styleFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Gujarati Content Library"
        description="Curated Ganesh Vandana shlokas, Tahuko verses, family invitations, and blessings."
        actions={
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={openNew}>
            Add Content
          </Button>
        }
      />

      {/* Category tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCatFilter('All')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium border whitespace-nowrap ${
            catFilter === 'All'
              ? 'bg-[#862C43] text-white border-[#862C43]'
              : 'bg-white text-[#575461] border-[#E8E5E0]'
          }`}
        >
          All ({contents.length})
        </button>
        {CONTENT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border whitespace-nowrap ${
              catFilter === cat
                ? 'bg-[#862C43] text-white border-[#862C43]'
                : 'bg-white text-[#575461] border-[#E8E5E0]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & style filter */}
      <div className="bg-white border border-[#E8E5E0] rounded-lg p-3 flex flex-wrap items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search Gujarati text, title, or English meaning..."
          size="sm"
          className="w-full sm:w-72"
        />
        <select
          value={styleFilter}
          onChange={(e) => setStyleFilter(e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md"
        >
          <option value="All">Writing Style: All</option>
          <option value="Traditional">Traditional</option>
          <option value="Poetic">Poetic</option>
          <option value="Formal">Formal</option>
          <option value="Modern">Modern</option>
        </select>
      </div>

      {/* Content list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Plus className="w-5 h-5" />}
          title="No Gujarati content found"
          description="Add a new Ganesh Vandana, Tahuko, or wedding blessing snippet."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#E8E5E0] rounded-lg p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-[#252333]">{item.title}</h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <StatusBadge label={item.category} tone="brand" />
                      <StatusBadge label={item.writingStyle} tone="neutral" />
                    </div>
                  </div>
                  <span className="text-[11px] text-[#777481] tabular-nums">
                    {item.usageCount} uses
                  </span>
                </div>

                <div className="p-3 rounded-md bg-[#FAF8F4] border border-[#EDE9E1] font-gujarati text-[14px] leading-relaxed text-[#252333] whitespace-pre-line">
                  {item.gujaratiText}
                </div>

                {item.englishTranslation && (
                  <p className="text-xs text-[#777481] leading-snug">
                    <span className="font-medium text-[#575461]">Meaning:</span> {item.englishTranslation}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#F0EDE8]">
                <div className="flex flex-wrap gap-1">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 text-[10.5px] rounded bg-[#F2F0EC] text-[#575461]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      navigator.clipboard?.writeText(item.gujaratiText);
                      notify('Copied Gujarati text', item.title);
                    }}
                  >
                    Copy
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => setPreviewItem(item)} title="Preview">
                    <Eye className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => openEdit(item)} title="Edit">
                    <Edit3 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      void duplicateContent(item.id).catch((error: unknown) =>
                        notify('Could not duplicate content', error instanceof Error ? error.message : 'Please try again.', 'error')
                      )
                    }
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      askConfirm({
                        title: 'Delete Gujarati snippet?',
                        message: `Remove "${item.title}" from the Content Library?`,
                        confirmLabel: 'Delete',
                        danger: true,
                        onConfirm: () => {
                          void deleteContent(item.id).catch((error: unknown) =>
                            notify('Could not delete content', error instanceof Error ? error.message : 'Please try again.', 'error')
                          );
                        },
                      })
                    }
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-[#C94C4C]" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog
        open={modalOpen}
        onClose={() => {
          if (!isSaving) setModalOpen(false);
        }}
        title={editingItem ? 'Edit Gujarati Content' : 'Add Gujarati Content'}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-[#252333] mb-1">Snippet Title</label>
            <input
              required
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g., Traditional Hastmelap Invitation"
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#252333] mb-1">Category</label>
              <select
                value={formCat}
                onChange={(e) => setFormCat(e.target.value as ContentCategory)}
                className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white"
              >
                {CONTENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#252333] mb-1">Writing Style</label>
              <select
                value={formStyle}
                onChange={(e) => setFormStyle(e.target.value as GujaratiContentItem['writingStyle'])}
                className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white"
              >
                <option value="Traditional">Traditional</option>
                <option value="Poetic">Poetic</option>
                <option value="Formal">Formal</option>
                <option value="Modern">Modern</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Gujarati Unicode Text</label>
            <textarea
              required
              rows={4}
              value={formGu}
              onChange={(e) => setFormGu(e.target.value)}
              placeholder="શ્રી ગણેશાય નમઃ..."
              className="w-full p-2.5 border border-[#E8E5E0] rounded-md font-gujarati text-sm"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Transliteration (optional)</label>
            <input
              type="text"
              value={formTranslit}
              onChange={(e) => setFormTranslit(e.target.value)}
              className="w-full h-8 px-3 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">English Translation</label>
            <input
              type="text"
              value={formEn}
              onChange={(e) => setFormEn(e.target.value)}
              className="w-full h-8 px-3 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Tags (comma separated)</label>
            <input
              type="text"
              value={formTags}
              onChange={(e) => setFormTags(e.target.value)}
              placeholder="Tahuko, Poetic, Family"
              className="w-full h-8 px-3 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" disabled={isSaving} onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
              {isSaving ? 'Saving…' : editingItem ? 'Save Changes' : 'Create Snippet'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Kankotri Preview Dialog */}
      <Dialog
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title ?? 'Preview'}
        subtitle={previewItem?.category}
      >
        {previewItem && (
          <div className="p-6 rounded-lg bg-[#FFFDF7] border-2 border-[#D1A65A]/50 text-center space-y-3">
            <div className="text-xs font-semibold uppercase tracking-widest text-[#B88B45]">
              Kankotri Typesetting Preview
            </div>
            <div className="font-gujarati-serif text-lg leading-relaxed text-[#252333] whitespace-pre-line">
              {previewItem.gujaratiText}
            </div>
            {previewItem.transliteration && (
              <div className="text-xs italic text-[#777481] pt-2 border-t border-[#EDE9E1]">
                {previewItem.transliteration}
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
};
