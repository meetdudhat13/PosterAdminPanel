import { Plus, Trash2, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { Dialog } from '../../components/common/Dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useFontLibraryScreen } from '../../hooks/useStudioScreens';
import type { FontItem } from '../../types';

export const FontLibraryScreen: React.FC<ReturnType<typeof useFontLibraryScreen>> = ({
  fonts,
  addFont,
  toggleFontStatus,
  deleteFont,
  askConfirm,
  notify,
}) => {
  const [sampleText, setSampleText] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);

  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [supportsGu, setSupportsGu] = useState(true);
  const [supportsEn, setSupportsEn] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const handleFontFilesSelected = (files: FileList | null) => {
    setNewFiles(files ? Array.from(files) : []);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newFiles.length === 0) {
      notify('Font files required', 'Choose one or more font files before registering them.', 'warning');
      return;
    }
    const languages: FontItem['languages'] = [];
    if (supportsGu) languages.push('Gujarati');
    if (supportsEn) languages.push('English');

    if (languages.length === 0) {
      notify('Select a language', 'Choose Gujarati, English, or both.', 'warning');
      return;
    }

    setIsSaving(true);
    const failedFiles: string[] = [];
    let uploadedCount = 0;
    try {
      for (const file of newFiles) {
        const name = file.name.replace(/\.[^.]+$/, '').trim();
        try {
          await addFont({ name, languages, file });
          uploadedCount += 1;
        } catch (error) {
          failedFiles.push(`${file.name}${error instanceof Error ? ` (${error.message})` : ''}`);
        }
      }

      if (failedFiles.length > 0) {
        notify(
          `${uploadedCount} of ${newFiles.length} fonts registered`,
          `Could not upload: ${failedFiles.join(', ')}`,
          'error'
        );
      } else {
        notify('Fonts registered', `${uploadedCount} font${uploadedCount === 1 ? '' : 's'} added to the library.`);
      }
      setNewFiles([]);
      setUploadOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Font Library"
        description="Manage Gujarati Unicode and display typefaces synced to the Template Builder and Android app."
        actions={
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setUploadOpen(true)}>
            Upload Font File
          </Button>
        }
      />

      {/* Interactive Live Specimen Controls */}
      <div className="bg-white border border-[#E8E5E0] rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-[#252333]">Live Gujarati Specimen Tester</div>
        </div>
        <input
          type="text"
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          placeholder="Type custom Gujarati or English text..."
          className="w-full h-10 px-3 border border-[#E8E5E0] rounded-md font-gujarati text-base text-[#252333] focus:outline-none focus:border-[#862C43]"
        />
      </div>

      {/* Font Cards */}
      <div className="space-y-3">
        {fonts.map((font) => (
          <div
            key={font.id}
            className="bg-white border border-[#E8E5E0] rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 lg:w-72 shrink-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-[#252333]">{font.name}</h3>
                <StatusBadge
                  label={font.status}
                  tone={font.status === 'Active' ? 'success' : 'neutral'}
                  dot
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#777481]">
                <span>{font.languages.join(' + ')}</span>
                <span>•</span>
                <span>{font.format}</span>
                <span>•</span>
                <span>{font.fileSize}</span>
                <span>•</span>
                <span>{font.templatesUsing} templates</span>
              </div>
            </div>

            {/* Live Gujarati Preview */}
            <div
              className="flex-1 px-4 py-3 rounded-md bg-[#FAF9F7] border border-[#EDE9E1] text-xl text-[#252333] overflow-hidden text-ellipsis whitespace-nowrap"
              style={{ fontFamily: font.cssFamily ? `"${font.cssFamily}", sans-serif` : font.familyCss }}
            >
              {sampleText}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                size="xs"
                onClick={() =>
                  void toggleFontStatus(font.id).catch((error: unknown) =>
                    notify('Could not update font', error instanceof Error ? error.message : 'Please try again.', 'error')
                  )
                }
              >
                {font.status === 'Active' ? 'Disable' : 'Activate'}
              </Button>
              {!font.isSystem && (
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() =>
                    askConfirm({
                      title: 'Delete font?',
                      message: `Remove "${font.name}" from the Font Library?`,
                      confirmLabel: 'Delete Font',
                      danger: true,
                      onConfirm: () => {
                        void deleteFont(font.id).catch((error: unknown) =>
                          notify('Could not delete font', error instanceof Error ? error.message : 'Please try again.', 'error')
                        );
                      },
                    })
                  }
                  title="Delete font"
                >
                  <Trash2 className="w-3.5 h-3.5 text-[#C94C4C]" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={uploadOpen}
        onClose={() => {
          if (isSaving) return;
          setUploadOpen(false);
        }}
        title="Upload Font File"
        subtitle="Register a Gujarati or bilingual typeface (.ttf, .otf, .woff, .woff2)."
      >
        <form onSubmit={handleUpload} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium text-[#252333] mb-1">Font Files</label>
            <input
            required
            type="file"
            multiple
            accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
            onChange={(event) => handleFontFilesSelected(event.target.files)}
            className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white file:mr-2 file:border-0 file:bg-transparent"
            />
            <p className="mt-1 text-[10px] text-[#777481]">TTF, OTF, WOFF or WOFF2; each file can be up to 15 MB. Font names are taken from the file names.</p>
          </div>
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={supportsGu}
                onChange={(e) => setSupportsGu(e.target.checked)}
                className="accent-[#862C43]"
              />
              Gujarati Unicode Support
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={supportsEn}
                onChange={(e) => setSupportsEn(e.target.checked)}
                className="accent-[#862C43]"
              />
              English / Latin Support
            </label>
          </div>
          <div className="p-4 border border-dashed border-[#D8D3CA] rounded-md bg-[#FAF9F7] text-center text-[#777481]">
            <Upload className="w-4 h-4 mx-auto mb-1 text-[#862C43]" />
            {newFiles.length > 0
              ? `${newFiles.length} file${newFiles.length === 1 ? '' : 's'} selected: ${newFiles.map((file) => file.name).join(', ')}`
              : 'Select one or more font files to upload them to the studio library.'}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" disabled={isSaving} onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSaving || newFiles.length === 0}>
              {isSaving ? 'Uploading…' : 'Register Font'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
