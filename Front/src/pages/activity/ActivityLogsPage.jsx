import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { MOCK_ACTIVITY_LOGS } from '../../data/mockData';
import { formatDate } from '../../utils/format';
import { User } from 'lucide-react';

export function ActivityLogsPage() {
  const [logs] = useState(MOCK_ACTIVITY_LOGS);
  const [moduleFilter, setModuleFilter] = useState('ALL');

  const filtered = moduleFilter === 'ALL'
    ? logs
    : logs.filter((l) => l.module === moduleFilter);

  const moduleColors = {
    picking: 'text-[#D2F822] bg-[#D2F822]/10 border-[#D2F822]/30',
    mqtt: 'text-[#38BDF8] bg-[#38BDF8]/10 border-[#38BDF8]/30',
    orders: 'text-[#9D8DF1] bg-[#9D8DF1]/10 border-[#9D8DF1]/30',
    inventory: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    auth: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  };

  const columns = [
    {
      header: 'Timestamp',
      key: 'timestamp',
      render: (val) => <span className="font-mono text-xs text-[#8E8E98]">{formatDate(val)}</span>,
    },
    {
      header: 'Module',
      key: 'module',
      render: (val) => (
        <span
          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase border ${moduleColors[val] || 'text-slate-400 bg-slate-500/10 border-slate-500/20'
            }`}
        >
          {val}
        </span>
      ),
    },
    {
      header: 'Action & Description',
      key: 'description',
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-xs text-[#F4F4F6] block">
            {row.action}
          </span>
          <p className="text-xs text-[#8E8E98] font-sans mt-0.5">{val}</p>
        </div>
      ),
    },
    {
      header: 'Operator / Hardware',
      key: 'user',
      render: (val) => (
        <span className="text-xs font-semibold text-[#F4F4F6] flex items-center gap-1.5">
          <User className="h-3 w-3 text-[#5A5A65]" />
          {val}
        </span>
      ),
    },
    {
      header: 'IP / Node',
      key: 'ip',
      render: (val) => <span className="font-mono text-xs text-[#8E8E98]">{val}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Audit Logs"
        description="Chronological security audit trail of all warehouse system events, NFC card reads, and Pick-to-Light hardware commands."
        breadcrumbs={[{ label: 'Activity Logs' }]}
      />

      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {['ALL', 'picking', 'mqtt', 'orders', 'auth'].map((m) => (
          <button
            key={m}
            onClick={() => setModuleFilter(m)}
            className={`px-4 py-2 rounded-full font-semibold tracking-wide uppercase transition-all ${moduleFilter === m
              ? 'bg-[#D2F822] text-[#121215] font-bold shadow-[0_0_20px_rgba(210,248,34,0.2)]'
              : 'bg-[#1B1B20] text-[#8E8E98] border border-white/[0.07] hover:text-[#F4F4F6]'
              }`}
          >
            {m}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Search log action, user, or IP address..."
        searchKeys={['action', 'description', 'user', 'ip', 'module']}
      />
    </div>
  );
}
