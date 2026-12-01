import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { MOCK_STOCK_MOVEMENTS } from '../../data/mockData';
import { formatDate } from '../../utils/format';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Wrench } from 'lucide-react';

export function StockMovementsPage() {
  const [movements] = useState(MOCK_STOCK_MOVEMENTS);
  const [typeFilter, setTypeFilter] = useState('ALL');

  const filtered = typeFilter === 'ALL'
    ? movements
    : movements.filter((m) => m.type === typeFilter);

  const typeConfig = {
    IN: { label: 'Inbound Restock', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30', icon: ArrowDownLeft },
    OUT: { label: 'Outbound Dispatch', color: 'text-[#38BDF8] bg-[#38BDF8]/10 border-[#38BDF8]/30', icon: ArrowUpRight },
    PICKING: { label: 'Pick-to-Light Pick', color: 'text-[#D2F822] bg-[#D2F822]/10 border-[#D2F822]/30', icon: CheckCircle2 },
    ADJUSTMENT: { label: 'Cycle Adjustment', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30', icon: Wrench },
  };

  const columns = [
    {
      header: 'Timestamp',
      key: 'timestamp',
      render: (val) => <span className="font-mono text-xs text-[#8E8E98]">{formatDate(val)}</span>,
    },
    {
      header: 'Movement Type',
      key: 'type',
      render: (val) => {
        const cfg = typeConfig[val] || typeConfig.ADJUSTMENT;
        const Icon = cfg.icon;
        return (
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${cfg.color}`}>
            <Icon className="h-3.5 w-3.5" />
            {cfg.label}
          </span>
        );
      },
    },
    {
      header: 'Product & SKU',
      key: 'productName',
      render: (val, row) => (
        <div>
          <p className="font-bold text-[#F4F4F6]">{val}</p>
          <p className="text-xs text-[#8E8E98] font-mono">{row.sku}</p>
        </div>
      ),
    },
    {
      header: 'Bay / Shelf',
      key: 'locationCode',
      render: (val) => (
        <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[#24242B] border border-white/[0.08] text-[#D2F822] font-bold">
          {val}
        </span>
      ),
    },
    {
      header: 'Quantity Delta',
      key: 'quantity',
      render: (val) => (
        <span
          className={`font-mono font-bold text-sm ${val > 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
        >
          {val > 0 ? `+${val}` : val} pcs
        </span>
      ),
    },
    {
      header: 'Reference',
      key: 'reference',
      render: (val) => <span className="font-mono text-xs text-[#8E8E98]">{val}</span>,
    },
    {
      header: 'Initiated By',
      key: 'user',
      render: (val) => <span className="text-xs font-medium text-[#F4F4F6]">{val}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Movement Ledger"
        description="Audit log of all physical Pick-to-Light disbursements, inbound shipments, and dispatch events."
        breadcrumbs={[{ label: 'Stock Movements' }]}
      />

      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {['ALL', 'PICKING', 'IN', 'OUT', 'ADJUSTMENT'].map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-4 py-2 rounded-full font-semibold tracking-wide transition-all ${typeFilter === t
              ? 'bg-[#D2F822] text-[#121215] font-bold shadow-[0_0_20px_rgba(210,248,34,0.2)]'
              : 'bg-[#1B1B20] text-[#8E8E98] border border-white/[0.07] hover:text-[#F4F4F6]'
              }`}
          >
            {t}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Search movement by SKU, reference, or user..."
        searchKeys={['sku', 'productName', 'locationCode', 'reference', 'user', 'type']}
      />
    </div>
  );
}
