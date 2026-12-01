import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../utils/cn';

export function SearchBar({ value, onChange, placeholder = 'Search across warehouse...', onClear, className }) {
  return (
    <div className={cn('relative w-full max-w-md', className)}>
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E98] pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 pl-10 pr-9 rounded-full bg-[#18181D] border border-white/[0.08] text-sm text-[#F4F4F6] placeholder-[#8E8E98] focus:outline-none focus:border-[#D2F822]/60 focus:ring-1 focus:ring-[#D2F822]/30 transition-all font-sans"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            if (onClear) onClear();
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8E8E98] hover:text-[#F4F4F6]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
