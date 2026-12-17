import {
  BarChart3,
  BookOpen,
  CalendarHeart,
  ChevronDown,
  ChevronRight,
  FileClock,
  FileUp,
  FolderKanban,
  FolderOpen,
  Image,
  LayoutDashboard,
  LayoutTemplate,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Settings,
  Type,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import type { useSidebar } from '../../hooks/useStudioScreens';
import type { RouteId } from '../../types';

interface NavItem {
  id: RouteId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Main',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'templates', label: 'Templates', icon: LayoutTemplate },
      { id: 'my-designs', label: 'My Designs', icon: FolderOpen },
    ],
  },
  {
    title: 'Design Studio',
    items: [
      { id: 'builder', label: 'Template Builder', icon: PenTool },
      { id: 'pdf-import', label: 'PDF Import', icon: FileUp },
      { id: 'extraction-history', label: 'Extraction History', icon: FileClock },
    ],
  },
  {
    title: 'Resources',
    items: [
      { id: 'assets', label: 'Asset Library', icon: Image },
      { id: 'fonts', label: 'Font Library', icon: Type },
      { id: 'content-library', label: 'Gujarati Content', icon: BookOpen },
      { id: 'events', label: 'Wedding Events', icon: CalendarHeart },
      { id: 'categories', label: 'Categories', icon: FolderKanban },
    ],
  },
  {
    title: 'Management',
    items: [
      { id: 'users', label: 'Users', icon: Users },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const AppSidebar: React.FC<ReturnType<typeof useSidebar>> = ({
  route,
  navigate,
  sidebarCollapsed,
  setSidebarCollapsed,
  extractionHistory,
  users,
}) => {
  const currentUser = users.find((user) => user.status === 'Active') ?? users[0];
  const userInitials = currentUser?.name
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? '';
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const needsReviewCount = extractionHistory.filter((j) => j.status === 'Needs Review').length;

  const toggleGroup = (title: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <aside
      className={`h-screen sticky top-0 bg-[#292638] text-[#E6E4EC] flex flex-col shrink-0 border-r border-[#1F1C2B] transition-[width] duration-200 ${
        sidebarCollapsed ? 'w-[64px]' : 'w-[228px]'
      }`}
    >
      {/* Brand header */}
      <div className="h-14 px-3.5 flex items-center justify-between border-b border-white/8 shrink-0">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-2.5 min-w-0 text-left"
          title="Kankotri Admin Studio"
        >
          <div className="w-8 h-8 rounded-md bg-[#862C43] border border-[#D1A65A]/45 flex items-center justify-center shrink-0">
            <span className="font-gujarati text-[15px] font-bold text-[#F5DFB5] leading-none">શ્રી</span>
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-white tracking-tight truncate">
                Kankotri Studio
              </div>
              <div className="text-[10px] text-[#A9A5B8] truncate">Festival Poster Maker</div>
            </div>
          )}
        </button>

        {!sidebarCollapsed && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="p-1 rounded text-[#A9A5B8] hover:text-white hover:bg-white/8"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {sidebarCollapsed && (
        <div className="flex justify-center py-2 border-b border-white/8">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="p-1.5 rounded text-[#A9A5B8] hover:text-white hover:bg-white/8"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-3" aria-label="Primary navigation">
        {NAV_GROUPS.map((group) => {
          const isGroupCollapsed = Boolean(collapsedGroups[group.title]);
          return (
            <div key={group.title}>
              {!sidebarCollapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#928EA3] hover:text-[#D1CEDB]"
                >
                  <span>{group.title}</span>
                  {isGroupCollapsed ? (
                    <ChevronRight className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </button>
              )}

              {(!isGroupCollapsed || sidebarCollapsed) && (
                <ul className="mt-0.5 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = route === item.id;
                    const showReviewDot = item.id === 'extraction-history' && needsReviewCount > 0;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => navigate(item.id)}
                          title={sidebarCollapsed ? item.label : undefined}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[12.5px] transition-colors relative ${
                            active
                              ? 'bg-[#862C43] text-white font-medium'
                              : 'text-[#C6C3D1] hover:text-white hover:bg-white/7'
                          } ${sidebarCollapsed ? 'justify-center' : ''}`}
                        >
                          {active && (
                            <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#D1A65A]" />
                          )}
                          <Icon className="w-4 h-4 shrink-0" />
                          {!sidebarCollapsed && (
                            <>
                              <span className="truncate flex-1 text-left">{item.label}</span>
                              {showReviewDot && (
                                <span className="px-1.5 py-0.2 text-[10px] rounded bg-[#D1A65A]/20 text-[#F1CF8E] font-medium">
                                  {needsReviewCount}
                                </span>
                              )}
                            </>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom user profile */}
      <div className="p-2.5 border-t border-white/8 shrink-0">
        <button
          type="button"
          onClick={() => navigate('settings')}
          title={currentUser?.name ?? ''}
          className={`w-full flex items-center gap-2.5 p-1.5 rounded-md hover:bg-white/7 transition-colors text-left ${
            sidebarCollapsed ? 'justify-center' : ''
          }`}
        >
          <div className="w-7 h-7 rounded-full bg-[#B88B45]/25 border border-[#D1A65A]/50 flex items-center justify-center text-[11px] font-semibold text-[#F1CF8E] shrink-0">
            {userInitials}
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-white truncate">{currentUser?.name}</div>
              <div className="text-[10.5px] text-[#9E9AAF] truncate">{currentUser?.role}</div>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
