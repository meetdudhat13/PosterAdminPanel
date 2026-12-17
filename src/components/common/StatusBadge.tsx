import React from 'react';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'brand' | 'gold';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F2F0EC] text-[#575461] border-[#E8E5E0]',
  success: 'bg-[#E9F5EF] text-[#27845B] border-[#C5E5D6]',
  warning: 'bg-[#FDF5E7] text-[#A87620] border-[#F0D9AE]',
  danger: 'bg-[#FCEEEE] text-[#C94C4C] border-[#F2CCCC]',
  brand: 'bg-[#F6EAEF] text-[#862C43] border-[#E5C5CE]',
  gold: 'bg-[#FAF3E4] text-[#9A6F2B] border-[#E6D1A5]',
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'neutral',
  dot = false,
  className = '',
}) => {
  const dotColor =
    tone === 'success'
      ? 'bg-[#27845B]'
      : tone === 'warning'
        ? 'bg-[#D49A36]'
        : tone === 'danger'
          ? 'bg-[#C94C4C]'
          : tone === 'brand'
            ? 'bg-[#862C43]'
            : tone === 'gold'
              ? 'bg-[#B88B45]'
              : 'bg-[#777481]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded border leading-tight ${TONE_CLASSES[tone]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />}
      {label}
    </span>
  );
};
