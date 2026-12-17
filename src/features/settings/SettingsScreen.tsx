import { Save } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useSettingsScreen } from '../../hooks/useStudioScreens';

export const SettingsScreen: React.FC<ReturnType<typeof useSettingsScreen>> = ({
  settings,
  updateSettings,
  notify,
}) => {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(form);
    } catch (error) {
      notify(
        'Could not save settings',
        error instanceof Error ? error.message : 'Please try again.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="Studio Settings"
        description="Configure canvas defaults, Gujarati OCR pipeline, and Festival Poster Maker sync."
      />

      <form onSubmit={handleSave} className="bg-white border border-[#E8E5E0] rounded-lg p-6 space-y-5 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium text-[#252333] mb-1">Workspace Name</label>
            <input
              type="text"
              required
              maxLength={150}
              value={form.studioName}
              onChange={(e) => setForm({ ...form, studioName: e.target.value })}
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Android Release Channel</label>
            <select
              value={form.androidReleaseChannel}
              onChange={(e) =>
                setForm({
                  ...form,
                  androidReleaseChannel: e.target.value as 'Production' | 'Beta Staging',
                })
              }
              className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white"
            >
              <option value="Production">Production (Festival Poster Maker)</option>
              <option value="Beta Staging">Beta Staging</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[#E8E5E0]">
          <div>
            <label className="block font-medium text-[#252333] mb-1">Default Canvas Width (px)</label>
            <input
              type="number"
              min={1}
              max={10000}
              required
              value={form.defaultPageWidth}
              onChange={(e) => setForm({ ...form, defaultPageWidth: Number(e.target.value) || 420 })}
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md tabular-nums"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Default Canvas Height (px)</label>
            <input
              type="number"
              min={1}
              max={10000}
              required
              value={form.defaultPageHeight}
              onChange={(e) => setForm({ ...form, defaultPageHeight: Number(e.target.value) || 594 })}
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md tabular-nums"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Default Print DPI</label>
            <select
              value={form.exportDpi}
              onChange={(e) => setForm({ ...form, exportDpi: e.target.value as '300' | '600' })}
              className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white"
            >
              <option value="300">300 DPI (Standard Print)</option>
              <option value="600">600 DPI (Gold Foil Ready)</option>
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E8E5E0] space-y-3">
          <div>
            <label className="block font-medium text-[#252333] mb-1">PDF Gujarati OCR Engine</label>
            <select
              value={form.ocrEngine}
              onChange={(e) => setForm({ ...form, ocrEngine: e.target.value as typeof form.ocrEngine })}
              className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white"
            >
              <option value="Gujarati Hybrid OCR v2">Gujarati Hybrid OCR v2 (Fastest)</option>
              <option value="High-Accuracy Vision OCR">High-Accuracy Vision OCR (Matra Preserving)</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.autoSaveDrafts}
              onChange={(e) => setForm({ ...form, autoSaveDrafts: e.target.checked })}
              className="accent-[#862C43]"
            />
            <span className="text-[#252333]">Automatically track unsaved edits inside Template Builder</span>
          </label>
        </div>

        <div className="pt-3 border-t border-[#E8E5E0] flex justify-end">
          <Button type="submit" variant="primary" size="md" disabled={saving} leftIcon={<Save className="w-4 h-4" />}>
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
};
