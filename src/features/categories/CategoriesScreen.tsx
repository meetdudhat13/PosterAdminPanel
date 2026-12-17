import { Pencil, Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { Dialog } from '../../components/common/Dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useCategoriesScreen } from '../../hooks/useStudioScreens';
import type { CategoryItem } from '../../types';

export const CategoriesScreen: React.FC<ReturnType<typeof useCategoriesScreen>> = ({
  categories,
  addCategory,
  updateCategory,
  deleteCategory,
  askConfirm,
  notify,
}) => {
  const [open, setOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [name, setName] = useState('');
  const [nameGu, setNameGu] = useState('');
  const [description, setDescription] = useState('');
  const [featured, setFeatured] = useState(false);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingCategory(null);
    setName('');
    setNameGu('');
    setDescription('');
    setFeatured(false);
  };

  const openCreate = () => {
    resetForm();
    setOpen(true);
  };

  const openEdit = (category: CategoryItem) => {
    setEditingCategory(category);
    setName(category.name);
    setNameGu(category.nameGu);
    setDescription(category.description);
    setFeatured(category.featured);
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      notify('Category name is required', 'Enter an English category name.', 'error');
      return;
    }

    setSaving(true);
    try {
      const values = {
        name: name.trim(),
        nameGu: nameGu.trim() || name.trim(),
        description: description.trim() || (editingCategory ? '' : 'Curated Kankotri invitation style.'),
        featured,
      };
      if (editingCategory) {
        await updateCategory(editingCategory.id, values);
      } else {
        await addCategory(values);
      }
      setOpen(false);
      resetForm();
    } catch (error) {
      notify(
        editingCategory ? 'Could not update category' : 'Could not create category',
        error instanceof Error ? error.message : 'Please try again.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Template Categories"
        description="Collections displayed inside the Festival Poster Maker Android app."
        actions={
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
            New Category
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white border border-[#E8E5E0] rounded-lg p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#252333]">{cat.name}</h3>
                <div className="text-xs font-gujarati text-[#862C43]">{cat.nameGu}</div>
              </div>
              <div className="flex items-center gap-1.5">
                {cat.featured && <StatusBadge label="Featured" tone="gold" />}
                <Button variant="secondary" size="xs" onClick={() => openEdit(cat)} aria-label={`Edit ${cat.name}`}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() =>
                    askConfirm({
                      title: 'Delete category?',
                      message:
                        cat.templateCount > 0
                          ? `${cat.name} has ${cat.templateCount} assigned template${cat.templateCount === 1 ? '' : 's'} and cannot be deleted until those templates are moved.`
                          : `${cat.name} will be permanently deleted.`,
                      confirmLabel: 'Delete Category',
                      danger: true,
                      onConfirm: () => {
                        void deleteCategory(cat.id).catch((error: unknown) =>
                          notify('Could not delete category', error instanceof Error ? error.message : 'Please try again.', 'error')
                        );
                      },
                    })
                  }
                  aria-label={`Delete ${cat.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
            <p className="text-xs text-[#777481] leading-relaxed">{cat.description}</p>
            <div className="pt-2 border-t border-[#F0EDE8] text-xs font-medium text-[#575461]">
              {cat.templateCount} templates
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={open}
        onClose={() => {
          if (!saving) setOpen(false);
        }}
        title={editingCategory ? 'Edit Template Category' : 'Create Template Category'}
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-[#252333] mb-1">Category Name (English)</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Engagement & Ring Ceremony"
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Gujarati Label</label>
            <input
              type="text"
              value={nameGu}
              onChange={(e) => setNameGu(e.target.value)}
              placeholder="e.g., સગાઈ નિમંત્રણ"
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md font-gujarati"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <label className="flex items-center gap-2 text-[#252333]">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-[#862C43]"
            />
            Feature this category
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? 'Saving...' : editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
