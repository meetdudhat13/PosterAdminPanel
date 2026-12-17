import {
  CheckSquare,
  Download,
  Edit3,
  Eye,
  Plus,
  Replace,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import { KankotriArtwork } from '../../components/artwork/KankotriArtwork';
import { Button } from '../../components/common/Button';
import { Dialog } from '../../components/common/Dialog';
import { EmptyState } from '../../components/common/EmptyState';
import { SearchInput } from '../../components/common/SearchInput';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useAssetLibraryScreen } from '../../hooks/useStudioScreens';
import { API_BASE_URL } from '../../services/api/config';
import type { ArtworkKey, AssetCategory, AssetItem } from '../../types';

const ASSET_CATEGORIES: AssetCategory[] = [
  'Backgrounds',
  'Borders',
  'Ganesh Illustrations',
  'Religious Symbols',
  'Floral Decorations',
  'Mandap Illustrations',
  'Patterns',
  'Photo Frames',
  'Stickers',
  'Icons',
];

export const AssetLibraryScreen: React.FC<ReturnType<typeof useAssetLibraryScreen>> = ({
  assets,
  addAsset,
  updateAsset,
  replaceAssetFile,
  deleteAssets,
  askConfirm,
  notify,
  globalSearch,
}) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [styleFilter, setStyleFilter] = useState<string>('All');
  const [colorFilter, setColorFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [sortRecent, setSortRecent] = useState(true);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drawerAsset, setDrawerAsset] = useState<AssetItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editCategory, setEditCategory] = useState<AssetCategory>('Icons');
  const [editStyle, setEditStyle] = useState('');
  const [editColorTag, setEditColorTag] = useState('');

  const [uploadOpen, setUploadOpen] = useState(false);
  const [newCat, setNewCat] = useState<AssetCategory>('Ganesh Illustrations');
  const [newArtwork, setNewArtwork] = useState<ArtworkKey>('ganesh-traditional');
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSavingMetadata, setIsSavingMetadata] = useState(false);
  const [isReplacingFile, setIsReplacingFile] = useState(false);
  const replaceFileInput = useRef<HTMLInputElement>(null);

  const styles = useMemo(() => ['All', ...Array.from(new Set(assets.map((a) => a.style)))], [assets]);
  const colors = useMemo(() => ['All', ...Array.from(new Set(assets.map((a) => a.colorTag)))], [assets]);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return assets
      .filter((a) => (catFilter === 'All' ? true : a.category === catFilter))
      .filter((a) => (styleFilter === 'All' ? true : a.style === styleFilter))
      .filter((a) => (colorFilter === 'All' ? true : a.colorTag === colorFilter))
      .filter((a) => (typeFilter === 'All' ? true : a.fileType === typeFilter))
      .filter((a) =>
        q
          ? a.name.toLowerCase().includes(q) ||
            a.category.toLowerCase().includes(q) ||
            a.tags.some((t) => t.toLowerCase().includes(q))
          : true
      )
      .sort((a, b) =>
        sortRecent ? b.uploadedAt.localeCompare(a.uploadedAt) : a.name.localeCompare(b.name)
      );
  }, [assets, catFilter, colorFilter, globalSearch, search, sortRecent, styleFilter, typeFilter]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openDrawer = (asset: AssetItem) => {
    setDrawerAsset(asset);
    setEditName(asset.name);
    setEditTags(asset.tags.join(', '));
    setEditCategory(asset.category);
    setEditStyle(asset.style);
    setEditColorTag(asset.colorTag);
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    askConfirm({
      title: `Delete ${selectedIds.length} selected assets?`,
      message: 'Selected assets will be removed from the library. Existing template snapshots remain intact.',
      confirmLabel: 'Delete Assets',
      danger: true,
      onConfirm: () => {
        void deleteAssets(selectedIds).then(() => setSelectedIds([])).catch((error: unknown) =>
          notify('Could not delete assets', error instanceof Error ? error.message : 'Please try again.', 'error')
        );
      },
    });
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newFiles.length === 0) {
      notify('Choose asset files', 'Select one or more SVG, PNG, or WEBP files before uploading.', 'warning');
      return;
    }
    setIsUploading(true);
    const failedFiles: string[] = [];
    let uploadedCount = 0;
    try {
      for (const file of newFiles) {
        try {
          await addAsset({
            name: file.name,
            category: newCat,
            style: 'Traditional',
            colorTag: 'Burgundy',
            artworkKey: newArtwork,
            previewBg: '#FFFDF7',
            previewAccent: '#862C43',
            tags: [newCat.split(' ')[0], file.name.split('.').pop()?.toUpperCase() ?? 'ASSET'],
            file,
          });
          uploadedCount += 1;
        } catch (error) {
          failedFiles.push(
            `${file.name}${error instanceof Error ? ` (${error.message})` : ''}`
          );
        }
      }

      if (failedFiles.length > 0) {
        notify(
          `${uploadedCount} of ${newFiles.length} assets uploaded`,
          `Could not upload: ${failedFiles.join(', ')}`,
          'error'
        );
      } else {
        notify('Assets uploaded', `${uploadedCount} asset${uploadedCount === 1 ? '' : 's'} added to the library.`);
      }
      setNewFiles([]);
      setUploadOpen(false);
    } finally {
      setIsUploading(false);
    }
  };

  const handleNewFilesSelected = (files: FileList | null) => {
    setNewFiles(files ? Array.from(files) : []);
  };

  const handleReplaceFile = async (file?: File) => {
    if (!drawerAsset || !file) return;
    setIsReplacingFile(true);
    try {
      const savedAsset = await replaceAssetFile(drawerAsset.id, file);
      setDrawerAsset(savedAsset);
    } catch (error) {
      notify('Asset replacement failed', error instanceof Error ? error.message : 'Please try again.', 'error');
    } finally {
      setIsReplacingFile(false);
      if (replaceFileInput.current) replaceFileInput.current.value = '';
    }
  };

  return (
    <div className="space-y-5 relative">
      <PageHeader
        title="Asset Library"
        description="Manage vector Ganesh motifs, borders, torans, mandaps, backgrounds, and stickers."
        actions={
          <>
            {selectedIds.length > 0 && (
              <Button
                variant="danger"
                size="md"
                leftIcon={<Trash2 className="w-4 h-4" />}
                onClick={handleBulkDelete}
              >
                Delete Selected ({selectedIds.length})
              </Button>
            )}
            <Button
              variant="primary"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setUploadOpen(true)}
            >
              Upload Asset
            </Button>
          </>
        }
      />

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCatFilter('All')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium border whitespace-nowrap ${
            catFilter === 'All'
              ? 'bg-[#862C43] text-white border-[#862C43]'
              : 'bg-white text-[#575461] border-[#E8E5E0] hover:bg-[#FAF9F7]'
          }`}
        >
          All Categories ({assets.length})
        </button>
        {ASSET_CATEGORIES.map((cat) => {
          const cnt = assets.filter((a) => a.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border whitespace-nowrap ${
                catFilter === cat
                  ? 'bg-[#862C43] text-white border-[#862C43]'
                  : 'bg-white text-[#575461] border-[#E8E5E0] hover:bg-[#FAF9F7]'
              }`}
            >
              {cat} ({cnt})
            </button>
          );
        })}
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-[#E8E5E0] rounded-lg p-3 flex flex-wrap items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search asset name or tag..."
          size="sm"
          className="w-full sm:w-56"
        />

        <select
          value={styleFilter}
          onChange={(e) => setStyleFilter(e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md"
        >
          {styles.map((s) => (
            <option key={s} value={s}>
              Style: {s}
            </option>
          ))}
        </select>

        <select
          value={colorFilter}
          onChange={(e) => setColorFilter(e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md"
        >
          {colors.map((c) => (
            <option key={c} value={c}>
              Color: {c}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-8 px-2.5 text-xs bg-white border border-[#E8E5E0] rounded-md"
        >
          <option value="All">File Type: All</option>
          <option value="SVG">SVG</option>
          <option value="PNG">PNG</option>
          <option value="WEBP">WEBP</option>
          <option value="JPEG">JPEG</option>
        </select>

        <button
          type="button"
          onClick={() => setSortRecent((v) => !v)}
          className="h-8 px-3 text-xs bg-white border border-[#E8E5E0] rounded-md text-[#252333] hover:bg-[#FAF9F7] ml-auto"
        >
          Sort: {sortRecent ? 'Recently Uploaded' : 'Name (A-Z)'}
        </button>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Upload className="w-5 h-5" />}
          title="No assets match your filters"
          description="Try clearing filters or upload a new SVG, PNG, WEBP, JPG, or JPEG asset."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((ast) => {
            const isSel = selectedIds.includes(ast.id);
            return (
              <div
                key={ast.id}
                className={`bg-white border rounded-lg overflow-hidden flex flex-col transition-colors ${
                  isSel ? 'border-[#862C43] ring-1 ring-[#862C43]' : 'border-[#E8E5E0]'
                }`}
              >
                <div
                  className="h-40 relative flex items-center justify-center p-4 border-b border-[#E8E5E0]"
                  style={{ backgroundColor: ast.previewBg }}
                >
                  <button
                    type="button"
                    onClick={() => toggleSelect(ast.id)}
                    aria-label={`Select ${ast.name}`}
                    className="absolute top-2.5 left-2.5 p-1 rounded bg-white/90 border border-[#E8E5E0] text-[#575461]"
                  >
                    {isSel ? (
                      <CheckSquare className="w-4 h-4 text-[#862C43]" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                  <span className="absolute top-2.5 right-2.5">
                    <StatusBadge label={ast.fileType} tone="neutral" />
                  </span>

                  {ast.fileUrl ? (
                    <img
                      src={`${API_BASE_URL}${ast.fileUrl}`}
                      alt={ast.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : ast.artworkKey ? (
                    <KankotriArtwork
                      artworkKey={ast.artworkKey}
                      color={ast.previewAccent}
                      className="w-24 h-24"
                    />
                  ) : (
                    <div className="w-24 h-28 rounded border border-[#D1A65A]/50 flex items-center justify-center text-[11px] font-medium text-[#777481]">
                      Texture Preview
                    </div>
                  )}
                </div>

                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[13px] font-semibold text-[#252333] truncate">{ast.name}</div>
                    <div className="text-[11.5px] text-[#777481] mt-0.5">{ast.category}</div>
                    <div className="text-[11px] text-[#8E8A96] mt-1">
                      {ast.dimensions} • {ast.fileSize} • {ast.uploadedAt}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F0EDE8]">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="xs" onClick={() => openDrawer(ast)} title="Preview & Edit">
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <a
                        href={ast.fileUrl ? `${API_BASE_URL}${ast.fileUrl}` : undefined}
                        download={`${ast.name}.${ast.fileType.toLowerCase()}`}
                        aria-label={`Download ${ast.name}`}
                        title="Download"
                        className="inline-flex items-center justify-center w-7 h-7 rounded text-[#575461] hover:bg-[#F7F6F3]"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() =>
                        askConfirm({
                          title: 'Delete asset?',
                          message: `Delete "${ast.name}" from the Asset Library?`,
                          confirmLabel: 'Delete',
                          danger: true,
                          onConfirm: () => {
                            void deleteAssets([ast.id]).catch((error: unknown) =>
                              notify('Could not delete asset', error instanceof Error ? error.message : 'Please try again.', 'error')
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
            );
          })}
        </div>
      )}

      {/* Asset Detail Drawer */}
      {drawerAsset && (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white border-l border-[#E8E5E0] shadow-2xl z-50 flex flex-col">
          <div className="px-5 py-4 border-b border-[#E8E5E0] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#252333]">Asset Inspector</h3>
              <p className="text-xs text-[#777481]">{drawerAsset.category}</p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerAsset(null)}
              className="p-1 rounded hover:bg-[#F7F6F3] text-[#777481]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto flex-1 space-y-4">
            <div
              className="h-56 rounded-lg border border-[#E8E5E0] flex items-center justify-center p-6"
              style={{ backgroundColor: drawerAsset.previewBg }}
            >
              {drawerAsset.fileUrl ? (
                <img
                  src={`${API_BASE_URL}${drawerAsset.fileUrl}`}
                  alt={drawerAsset.name}
                  className="max-w-full max-h-full object-contain"
                />
              ) : drawerAsset.artworkKey ? (
                <KankotriArtwork
                  artworkKey={drawerAsset.artworkKey}
                  color={drawerAsset.previewAccent}
                  className="w-40 h-40"
                />
              ) : (
                <span className="text-xs text-[#777481]">{drawerAsset.name}</span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-[#FAF9F7] border border-[#E8E5E0] rounded-md p-3">
              <div>
                <span className="text-[#777481]">Format:</span> <strong>{drawerAsset.fileType}</strong>
              </div>
              <div>
                <span className="text-[#777481]">Dimensions:</span> <strong>{drawerAsset.dimensions}</strong>
              </div>
              <div>
                <span className="text-[#777481]">File size:</span> <strong>{drawerAsset.fileSize}</strong>
              </div>
              <div>
                <span className="text-[#777481]">Uploaded:</span> <strong>{drawerAsset.uploadedAt}</strong>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-[#777481] mb-1">Asset Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E8E5E0] rounded"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#777481] mb-1">Category</label>
                <select
                  value={editCategory}
                  onChange={(event) => setEditCategory(event.target.value as AssetCategory)}
                  className="w-full h-8 px-2.5 border border-[#E8E5E0] rounded bg-white"
                >
                  {ASSET_CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#777481] mb-1">Style</label>
                  <input
                    type="text"
                    value={editStyle}
                    onChange={(event) => setEditStyle(event.target.value)}
                    className="w-full h-8 px-2.5 border border-[#E8E5E0] rounded"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#777481] mb-1">Color Tag</label>
                  <input
                    type="text"
                    value={editColorTag}
                    onChange={(event) => setEditColorTag(event.target.value)}
                    className="w-full h-8 px-2.5 border border-[#E8E5E0] rounded"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#777481] mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E8E5E0] rounded"
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                  disabled={isSavingMetadata}
                  onClick={() => {
                    setIsSavingMetadata(true);
                    void updateAsset(drawerAsset.id, {
                      name: editName,
                      category: editCategory,
                      style: editStyle,
                      colorTag: editColorTag,
                      tags: editTags
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    }).then((updated) => {
                      setDrawerAsset(updated);
                    }).catch((error: unknown) => {
                      notify('Could not save asset metadata', error instanceof Error ? error.message : 'Please try again.', 'error');
                    }).finally(() => setIsSavingMetadata(false));
                  }}
                >
                  {isSavingMetadata ? 'Saving…' : 'Save Metadata'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Replace className="w-3.5 h-3.5" />}
                  disabled={isReplacingFile}
                  onClick={() => replaceFileInput.current?.click()}
                >
                  {isReplacingFile ? 'Replacing…' : 'Replace File'}
                </Button>
                <input
                  ref={replaceFileInput}
                  type="file"
                  accept=".svg,.png,.webp,.jpg,.jpeg,image/svg+xml,image/png,image/webp,image/jpeg"
                  className="hidden"
                  onChange={(event) => void handleReplaceFile(event.target.files?.[0])}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      <Dialog
        open={uploadOpen}
        onClose={() => {
          if (!isUploading) setUploadOpen(false);
        }}
        title="Upload Design Asset"
        subtitle="Add SVG, PNG, WEBP, JPG, or JPEG assets to the studio library."
      >
        <form onSubmit={handleUploadSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#252333] mb-1">Category</label>
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as AssetCategory)}
                className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white"
              >
                {ASSET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#252333] mb-1">Asset File</label>
              <input
                required
                type="file"
                multiple
                accept=".svg,.png,.webp,.jpg,.jpeg,image/svg+xml,image/png,image/webp,image/jpeg"
                onChange={(event) => handleNewFilesSelected(event.target.files)}
                className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white file:mr-2 file:border-0 file:bg-transparent"
              />
            </div>
          </div>
          <div className="text-[11px] text-[#777481]">
            {newFiles.length > 0
              ? `${newFiles.length} file${newFiles.length === 1 ? '' : 's'} selected: ${newFiles.map((file) => file.name).join(', ')}`
              : 'Asset names will match their file names.'}
          </div>
          <p className="text-[10px] text-[#777481]">SVG, PNG, WEBP, JPG, or JPEG files up to 20 MB. File type and contents are checked by the server.</p>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Vector Preview Source</label>
            <select
              value={newArtwork}
              onChange={(e) => setNewArtwork(e.target.value as ArtworkKey)}
              className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white"
            >
              <option value="ganesh-traditional">Traditional Ganesh</option>
              <option value="border-mandala">Mandala Frame</option>
              <option value="floral-toran">Marigold Toran</option>
              <option value="kalash-motif">Mangal Kalash</option>
              <option value="mandap-illustration">Mandap Illustration</option>
              <option value="couple-silhouette">Couple Silhouette</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" disabled={isUploading} onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isUploading}>
              {isUploading ? 'Uploading…' : 'Upload to Library'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
