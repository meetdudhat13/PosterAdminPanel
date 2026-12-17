import { ChevronRight } from 'lucide-react';
import React from 'react';
import { ROUTE_META } from '../../app/routes';
import type { useBreadcrumbs } from '../../hooks/useStudioScreens';

export const Breadcrumbs: React.FC<ReturnType<typeof useBreadcrumbs>> = ({
  route,
  navigate,
  activeTemplate,
}) => {
  const meta = ROUTE_META[route];

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#777481] min-w-0">
      <button
        type="button"
        onClick={() => navigate('dashboard')}
        className="hover:text-[#252333] transition-colors shrink-0"
      >
        Kankotri Studio
      </button>
      <ChevronRight className="w-3.5 h-3.5 text-[#B4B0BC] shrink-0" />
      <span className="text-[#777481] shrink-0 hidden sm:inline">{meta.section}</span>
      <ChevronRight className="w-3.5 h-3.5 text-[#B4B0BC] shrink-0 hidden sm:inline" />
      <span className="font-medium text-[#252333] truncate">
        {route === 'builder' ? `${meta.label} — ${activeTemplate.name}` : meta.label}
      </span>
    </nav>
  );
};
