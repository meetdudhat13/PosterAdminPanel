import {
  Bell,
  ChevronDown,
  Eye,
  Redo2,
  Save,
  Send,
  Settings,
  Undo2,
  User,
} from 'lucide-react';
import React, { useState } from 'react';
import type { useBreadcrumbs, useTopbar } from '../../hooks/useStudioScreens';
import { Button } from '../common/Button';
import { Dropdown } from '../common/Dropdown';
import { SearchInput } from '../common/SearchInput';
import { Breadcrumbs } from './Breadcrumbs';

type TopbarProps = ReturnType<typeof useTopbar> & {
  breadcrumbsProps: ReturnType<typeof useBreadcrumbs>;
};

export const Topbar: React.FC<TopbarProps> = ({
  route,
  navigate,
  globalSearch,
  setGlobalSearch,
  activities,
  canUndo,
  canRedo,
  undo,
  redo,
  activeTemplate,
  setPreviewTemplate,
  saveBuilderDraft,
  publishBuilderTemplate,
  builderDirty,
  users,
  breadcrumbsProps,
}) => {
  const currentUser = users.find((user) => user.status === 'Active') ?? users[0];
  const userInitials = currentUser?.name
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? '';

  const [notifOpen, setNotifOpen] = useState(false);

  const handleGlobalSearchChange = (value: string) => {
    setGlobalSearch(value);
  };

  return (
    <header className="h-14 bg-white border-b border-[#E8E5E0] px-5 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
      <div className="min-w-0 flex-1 flex items-center gap-4">
        <Breadcrumbs {...breadcrumbsProps} />
      </div>

      {route === 'builder' ? (
        <div className="flex items-center gap-2 shrink-0">
          {builderDirty && (
            <span className="text-[11px] text-[#B88B45] font-medium mr-1 hidden md:inline">
              Unsaved changes
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            leftIcon={<Undo2 className="w-3.5 h-3.5" />}
          >
            <span className="hidden lg:inline">Undo</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
            leftIcon={<Redo2 className="w-3.5 h-3.5" />}
          >
            <span className="hidden lg:inline">Redo</span>
          </Button>
          <div className="w-px h-5 bg-[#E8E5E0] mx-0.5" />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPreviewTemplate(activeTemplate)}
            leftIcon={<Eye className="w-3.5 h-3.5" />}
          >
            Preview
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={saveBuilderDraft}
            leftIcon={<Save className="w-3.5 h-3.5" />}
          >
            Save Draft
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={publishBuilderTemplate}
            leftIcon={<Send className="w-3.5 h-3.5" />}
          >
            Publish
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-3 shrink-0">
          <SearchInput
            value={globalSearch}
            onChange={handleGlobalSearchChange}
            placeholder="Search templates, assets, Gujarati copy..."
            size="sm"
            className="w-56 lg:w-72 hidden sm:flex"
          />

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              title="Recent activity notifications"
              aria-label="Notifications"
              className="w-8 h-8 rounded-md border border-[#E8E5E0] bg-white hover:bg-[#F7F6F3] flex items-center justify-center text-[#575461] relative"
            >
              <Bell className="w-4 h-4" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#862C43] absolute top-1.5 right-1.5" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-[#E8E5E0] rounded-lg shadow-xl z-40 overflow-hidden">
                <div className="px-3.5 py-2.5 border-b border-[#E8E5E0] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#252333]">Studio Activity</span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] text-[#862C43] hover:underline"
                  >
                    Close
                  </button>
                </div>
                <div className="divide-y divide-[#F0EDE8] max-h-72 overflow-y-auto">
                  {activities.slice(0, 5).map((act) => (
                    <div key={act.id} className="px-3.5 py-2.5 text-xs">
                      <div className="font-medium text-[#252333]">{act.action}</div>
                      <div className="text-[#777481] truncate mt-0.5">{act.target}</div>
                      <div className="text-[10.5px] text-[#9895A1] mt-1">
                        {act.actor} • {act.timestamp}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Admin profile dropdown */}
          <Dropdown
            trigger={
              <button
                type="button"
                className="flex items-center gap-2 h-8 pl-1.5 pr-2.5 rounded-md border border-[#E8E5E0] bg-white hover:bg-[#F7F6F3] text-xs font-medium text-[#252333]"
              >
                <span className="w-5 h-5 rounded-full bg-[#862C43] text-white text-[10px] font-semibold flex items-center justify-center">
                  {userInitials}
                </span>
                <span className="hidden md:inline">{currentUser?.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#777481]" />
              </button>
            }
            items={[
              {
                label: 'My Designs',
                icon: <User className="w-3.5 h-3.5 text-[#777481]" />,
                onClick: () => navigate('my-designs'),
              },
              {
                label: 'Studio Settings',
                icon: <Settings className="w-3.5 h-3.5 text-[#777481]" />,
                onClick: () => navigate('settings'),
              },
            ]}
          />
        </div>
      )}
    </header>
  );
};
