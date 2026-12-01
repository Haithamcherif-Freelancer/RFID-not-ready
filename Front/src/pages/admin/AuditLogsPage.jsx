import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { warehouseService } from '../../services/warehouseService';
import { useNotifications } from '../../context/NotificationContext';
import { History, Shield, RefreshCw } from 'lucide-react';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useNotifications();

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await warehouseService.getAuditLogs();
      setLogs(data || []);
    } catch {
      addToast('Error loading audit trail', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const getActionBadge = (action) => {
    let color = 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30';
    if (action.includes('COMPLETE') || action.includes('PICKED')) {
      color = 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30';
    } else if (action.includes('CANCEL') || action.includes('OUT')) {
      color = 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30';
    } else if (action.includes('START') || action.includes('IN')) {
      color = 'bg-[#D2F822]/15 text-[#D2F822] border-[#D2F822]/30';
    }

    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${color}`}>
        {action}
      </span>
    );
  };

  const columns = [
    {
      header: 'Timestamp',
      key: 'timestamp',
      render: (val) => (
        <span className="font-mono text-[11px] text-[#8E8E98]">
          {val ? new Date(val).toLocaleString() : '—'}
        </span>
      ),
    },
    {
      header: 'Action',
      key: 'action',
      render: (val) => getActionBadge(val || 'ACTION'),
    },
    {
      header: 'Actor',
      key: 'actor_id',
      render: (val, row) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-bold text-xs text-[#F4F4F6]">ID: {val}</span>
          <span className="text-[10px] uppercase font-semibold text-[#8E8E98] px-1.5 py-0.5 rounded bg-[#24242B]">
            {row.actor_role || 'worker'}
          </span>
        </div>
      ),
    },
    {
      header: 'Target ID',
      key: 'target_id',
      render: (val) => (
        <span className="font-mono text-xs text-[#D2F822]">
          {val || '—'}
        </span>
      ),
    },
    {
      header: 'Details',
      key: 'details',
      render: (val) => (
        <span className="text-xs text-[#8E8E98]">
          {val || '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouse Audit Trail"
        description="Immutable log of all actor events, state transitions, picking confirmations, and NFC validations."
        breadcrumbs={[{ label: 'Admin' }, { label: 'Audit Logs' }]}
        actions={
          <button
            onClick={loadLogs}
            className="flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#24242B] border border-white/[0.08] text-xs font-semibold text-[#8E8E98] hover:text-[#F4F4F6] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Trail
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={logs}
        searchable
        searchPlaceholder="Filter logs by action, actor, or target ID..."
      />
    </div>
  );
}
