import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowUp } from 'lucide-react';
import { cn } from '../../utils/cn';

export function StatCard({ title, value, change, isPositive, comparisonText, icon: Icon, trend = [], color = 'lime' }) {
  const colorMap = {
    lime: {
      border: 'hover:border-[#D2F822]/50',
      iconBg: 'bg-[#D2F822]/15 text-[#D2F822] border-[#D2F822]/30',
      glow: 'hover:shadow-lg hover:shadow-[#D2F822]/10',
      stroke: '#D2F822',
    },
    cyan: {
      border: 'hover:border-[#38BDF8]/50',
      iconBg: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
      glow: 'hover:shadow-lg hover:shadow-[#38BDF8]/10',
      stroke: '#38BDF8',
    },
    emerald: {
      border: 'hover:border-[#22C55E]/50',
      iconBg: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
      glow: '',
      stroke: '#22C55E',
    },
    amber: {
      border: 'hover:border-[#F59E0B]/50',
      iconBg: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
      glow: '',
      stroke: '#F59E0B',
    },
    rose: {
      border: 'hover:border-[#EF4444]/50',
      iconBg: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
      glow: '',
      stroke: '#EF4444',
    },
  };

  const scheme = colorMap[color] || colorMap.lime;

  // Render SVG Sparkline
  const min = Math.min(...trend, 0);
  const max = Math.max(...trend, 1);
  const range = max - min || 1;
  const width = 80;
  const height = 28;
  const points = trend.map((val, idx) => {
    const x = (idx / (trend.length - 1 || 1)) * width;
    const y = height - ((val - min) / range) * (height - 6) - 3;
    return `${x},${y}`;
  }).join(' ');

  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className={cn(
        'group relative rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-4 transition-all shadow-sm',
        scheme.border,
        scheme.glow
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-medium text-[#8E8E98]">
            {title}
          </span>
          <div className="mt-1.5 text-2xl font-bold tracking-tight text-[#F4F4F6] font-mono">
            {value}
          </div>
        </div>

        {Icon && (
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl border transition-transform group-hover:scale-105', scheme.iconBg)}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-white/[0.05]">
        <div className="flex items-center gap-1.5 text-xs">
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold',
              isPositive
                ? 'bg-[#D2F822]/15 text-[#D2F822] border border-[#D2F822]/30'
                : 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
            )}
          >
            {isPositive ? <ArrowUp className="h-3 w-3 stroke-[2.5]" /> : <TrendingDown className="h-3 w-3 stroke-[2.5]" />}
            {change}
          </span>
          <span className="text-[#8E8E98] text-[11px] truncate">{comparisonText}</span>
        </div>

        {trend.length > 1 && (
          <svg className="w-16 h-6 overflow-visible">
            <polyline
              fill="none"
              stroke={scheme.stroke}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
          </svg>
        )}
      </div>
    </motion.div>
  );
}
