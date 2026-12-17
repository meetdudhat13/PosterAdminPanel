import { Search, X } from 'lucide-react';
import React from 'react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  size = 'md',
}) => {
  const h = size === 'sm' ? 'h-8 text-xs' : 'h-9 text-[13px]';
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="w-3.5 h-3.5 text-[#777481] absolute left-3 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full ${h} pl-8.5 pr-7 bg-white border border-[#E8E5E0] rounded-md text-[#252333] placeholder:text-[#9895A1] focus:outline-none focus:border-[#862C43] transition-colors`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2 p-0.5 text-[#777481] hover:text-[#252333]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
