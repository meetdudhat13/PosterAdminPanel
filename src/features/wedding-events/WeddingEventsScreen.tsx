import { Pencil, Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { KankotriArtwork } from '../../components/artwork/KankotriArtwork';
import { Button } from '../../components/common/Button';
import { Dialog } from '../../components/common/Dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useWeddingEventsScreen } from '../../hooks/useStudioScreens';
import type { WeddingEventItem } from '../../types';

export const WeddingEventsScreen: React.FC<ReturnType<typeof useWeddingEventsScreen>> = ({
  events,
  addEvent,
  updateEvent,
  toggleEventActive,
  deleteEvent,
  askConfirm,
  notify,
}) => {
  const [open, setOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<WeddingEventItem | null>(null);
  const [nameGu, setNameGu] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [defaultTime, setDefaultTime] = useState('10:00 AM');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingEvent(null);
    setNameGu('');
    setNameEn('');
    setDefaultTime('10:00 AM');
    setDescription('');
    setOpen(true);
  };

  const openEdit = (event: WeddingEventItem) => {
    setEditingEvent(event);
    setNameGu(event.nameGu);
    setNameEn(event.nameEn);
    setDefaultTime(event.defaultTime);
    setDescription(event.description);
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameGu.trim() || !nameEn.trim()) {
      notify('Event names are required', 'Enter both Gujarati and English event names.', 'error');
      return;
    }
    setSaving(true);
    try {
      const changes = {
        nameGu: nameGu.trim(),
        nameEn: nameEn.trim(),
        defaultTime: defaultTime.trim(),
        description: description.trim(),
      };
      if (editingEvent) {
        await updateEvent(editingEvent.id, changes);
      } else {
        await addEvent({
          ...changes,
          description: changes.description || 'Traditional Gujarati wedding ceremony.',
          iconKey: 'kalash-motif',
          isActive: true,
        });
      }
      setOpen(false);
    } catch (error) {
      notify(
        editingEvent ? 'Could not update event' : 'Could not create event',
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
        title="Wedding Events"
        description="Preconfigured Gujarati ceremony blocks available inside the Template Builder."
        actions={
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
            Add Event Preset
          </Button>
        }
      />

      <div className="bg-white border border-[#E8E5E0] rounded-lg divide-y divide-[#F0EDE8]">
        {events.map((ev) => (
          <div key={ev.id} className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-md bg-[#FAF3E4] border border-[#E8E5E0] flex items-center justify-center shrink-0 p-1.5">
                <KankotriArtwork artworkKey={ev.iconKey} className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-gujarati font-semibold text-sm text-[#252333]">{ev.nameGu}</span>
                  <span className="text-xs text-[#777481]">({ev.nameEn})</span>
                </div>
                <p className="text-xs text-[#777481] mt-0.5 truncate">{ev.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs text-[#575461] tabular-nums">{ev.defaultTime}</span>
              <StatusBadge
                label={ev.isActive ? 'Active' : 'Hidden'}
                tone={ev.isActive ? 'success' : 'neutral'}
                dot
              />
              <Button
                variant="secondary"
                size="xs"
                onClick={() => {
                  void toggleEventActive(ev.id).catch((error: unknown) =>
                    notify('Could not update event status', error instanceof Error ? error.message : 'Please try again.', 'error')
                  );
                }}
              >
                {ev.isActive ? 'Disable' : 'Enable'}
              </Button>
              <Button variant="secondary" size="xs" onClick={() => openEdit(ev)} aria-label={`Edit ${ev.nameEn}`}>
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="secondary"
                size="xs"
                onClick={() =>
                  askConfirm({
                    title: 'Delete wedding event?',
                    message: `“${ev.nameEn}” will be permanently removed from event presets.`,
                    confirmLabel: 'Delete Event',
                    danger: true,
                    onConfirm: () => {
                      void deleteEvent(ev.id).catch((error: unknown) =>
                        notify('Could not delete event', error instanceof Error ? error.message : 'Please try again.', 'error')
                      );
                    },
                  })
                }
                aria-label={`Delete ${ev.nameEn}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={open}
        onClose={() => {
          if (!saving) setOpen(false);
        }}
        title={editingEvent ? 'Edit Wedding Event Preset' : 'Add Wedding Event Preset'}
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-[#252333] mb-1">Gujarati Event Name</label>
            <input
              required
              type="text"
              value={nameGu}
              onChange={(e) => setNameGu(e.target.value)}
              placeholder="e.g., મામેરું / મોસાળું"
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md font-gujarati"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#252333] mb-1">English Name</label>
              <input
                required
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g., Mameru Ceremony"
                className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium text-[#252333] mb-1">Default Time</label>
              <input
                type="text"
                value={defaultTime}
                onChange={(e) => setDefaultTime(e.target.value)}
                className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md"
              />
            </div>
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? 'Saving...' : editingEvent ? 'Save Changes' : 'Add Event'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
