import React from 'react';
import { cn } from '../../utils/cn';

export function ProgressBar({ value, max = 100, label, showValue = true, color = 'lime', size = 'md' }) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const colorVariants = {
    lime: 'bg-[#D2F822]',
    sky: 'bg-[#38BDF8]',
    cyan: 'bg-[#22D3EE]',
    purple: 'bg-[#9D8DF1]',
    emerald: 'bg-[#22C55E]',
    amber: 'bg-[#F59E0B]',
    rose: 'bg-[#EF4444]',
  };

  const barHeight = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex justify-between items-center text-xs mb-1.5 text-[#8E8E98]">
          {label && <span className="font-medium">{label}</span>}
          {showValue && <span className="font-mono font-medium text-[#F4F4F6]">{Math.round(percentage)}%</span>}
        </div>
      )}
      <div className={cn('w-full bg-[#18181D] border border-white/[0.05] rounded-full overflow-hidden p-0.5', barHeight)}>
        <div
          className={cn('h-full rounded-full transition-all duration-500 ease-out shadow-sm', colorVariants[color] || colorVariants.lime)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
