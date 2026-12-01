import React from 'react';
import { cn } from '../../utils/cn';

const STATUS_CONFIGS = {
  // Order numeric / French states
  '0': { label: '0: En attente', bg: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30', dot: 'bg-[#F59E0B]' },
  '1': { label: '1: En cours', bg: 'bg-[#D2F822]/15 text-[#D2F822] border-[#D2F822]/30', dot: 'bg-[#D2F822] animate-pulse' },
  '2': { label: '2: Prêt', bg: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30', dot: 'bg-[#22C55E]' },
  EN_ATTENTE: { label: '0: En attente', bg: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30', dot: 'bg-[#F59E0B]' },
  EN_COURS: { label: '1: En cours', bg: 'bg-[#D2F822]/15 text-[#D2F822] border-[#D2F822]/30', dot: 'bg-[#D2F822] animate-pulse' },
  PRET: { label: '2: Prêt', bg: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30', dot: 'bg-[#22C55E]' },

  // Order statuses
  COMPLETED: { label: 'Completed', bg: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30', dot: 'bg-[#22C55E]' },
  IN_PICKING: { label: 'In Picking', bg: 'bg-[#D2F822]/15 text-[#D2F822] border-[#D2F822]/30', dot: 'bg-[#D2F822] animate-pulse' },
  CONFIRMED: { label: 'Confirmed', bg: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30', dot: 'bg-[#38BDF8]' },
  PENDING: { label: 'Pending', bg: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30', dot: 'bg-[#F59E0B]' },
  CANCELLED: { label: 'Cancelled', bg: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30', dot: 'bg-[#EF4444]' },

  // Reference UI Exact Badges
  PICKED: { label: 'Picked', bg: 'bg-[#D2F822]/15 text-[#D2F822] border-[#D2F822]/30', dot: 'bg-[#D2F822]' },
  PACKED: { label: 'Packed', bg: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30', dot: 'bg-[#38BDF8]' },
  SHIPPED: { label: 'Shipped', bg: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30', dot: 'bg-[#22C55E]' },

  // Stock statuses
  IN_STOCK: { label: 'In Stock', bg: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30', dot: 'bg-[#22C55E]' },
  LOW_STOCK: { label: 'Low Stock', bg: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30', dot: 'bg-[#F59E0B] animate-pulse' },
  OUT_OF_STOCK: { label: 'Out of Stock', bg: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30', dot: 'bg-[#EF4444]' },

  // Worker statuses
  AVAILABLE: { label: 'Available', bg: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30', dot: 'bg-[#22C55E]' },
  BUSY: { label: 'Picking Active', bg: 'bg-[#D2F822]/15 text-[#D2F822] border-[#D2F822]/30', dot: 'bg-[#D2F822] animate-ping' },
  OFFLINE: { label: 'Offline', bg: 'bg-slate-500/10 text-slate-400 border-slate-500/20', dot: 'bg-slate-500' },

  // Priorities
  URGENT: { label: 'Urgent', bg: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30 font-semibold', dot: 'bg-[#EF4444]' },
  HIGH: { label: 'High Priority', bg: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30', dot: 'bg-[#F59E0B]' },
  NORMAL: { label: 'Standard', bg: 'bg-slate-500/10 text-slate-400 border-slate-500/20', dot: 'bg-slate-400' },
};

export function StatusBadge({ status, customLabel, size = 'md' }) {
  const normalizedKey = String(status || '').toUpperCase();
  const config = STATUS_CONFIGS[normalizedKey] || {
    label: customLabel || status,
    bg: 'bg-[#25252C] text-[#8E8E98] border-white/10',
    dot: 'bg-[#8E8E98]',
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-0.5 text-xs';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide',
        config.bg,
        sizeClasses
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      {customLabel || config.label}
    </span>
  );
}
