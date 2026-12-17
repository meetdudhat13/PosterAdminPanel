import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white border border-[#E8E5E0] rounded-lg">
      <div className="w-11 h-11 rounded-full bg-[#F7F6F3] border border-[#E8E5E0] flex items-center justify-center text-[#777481] mb-3">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-[#252333]">{title}</h3>
      <p className="text-xs text-[#777481] mt-1 max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
