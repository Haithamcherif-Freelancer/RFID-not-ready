import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { warehouseService } from '../../services/warehouseService';
import { useNotifications } from '../../context/NotificationContext';
import { UserCheck, Radio, RefreshCw, Smartphone } from 'lucide-react';

export default function AttendancePage() {
  const [workers, setWorkers] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useNotifications();

  const loadData = async () => {
    setLoading(true);
    try {
      const [workerList, logList] = await Promise.all([
        warehouseService.getWorkers(),
        warehouseService.getAttendanceLogs(),
      ]);
      setWorkers(workerList || []);
      setAttendanceLogs(logList || []);
    } catch {
      addToast('Error loading attendance data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSimulateScan = async (worker) => {
    try {
      addToast(`Simulating NFC badge scan for ${worker.name}...`, 'info');
      await warehouseService.simulateWorkerBadgeScan(worker.id);
      addToast(`NFC Badge verified! Presence updated for ${worker.name}.`, 'success');
      loadData();
    } catch {
      addToast('NFC Scan failed', 'error');
    }
  };

  const presentCount = workers.filter((w) => w.isPresent || w.is_present === 1).length;

  const workerColumns = [
    {
      header: 'Worker Name',
      key: 'name',
      render: (val, row) => (
        <div>
          <span className="font-semibold text-xs text-[#F4F4F6]">{val}</span>
          <p className="text-[11px] text-[#8E8E98] font-mono">ID: {row.id} · {row.email}</p>
        </div>
      ),
    },
    {
      header: 'NFC Card UID',
      key: 'nfc_uid',
      render: (val) => (
        <span className="font-mono text-xs text-[#D2F822] bg-[#24242B] px-2.5 py-1 rounded-full border border-white/[0.08]">
          {val || 'NFC-UNASSIGNED'}
        </span>
      ),
    },
    {
      header: 'Floor Presence',
      key: 'is_present',
      render: (_, row) => {
        const isPresent = row.isPresent || row.is_present === 1;
        return (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${isPresent ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30' : 'bg-white/5 text-[#8E8E98] border-white/10'}`}>
            <span className={`w-2 h-2 rounded-full ${isPresent ? 'bg-[#22C55E] animate-pulse' : 'bg-[#8E8E98]'}`} />
            {isPresent ? 'Checked In' : 'Not Present'}
          </span>
        );
      },
    },
    {
      header: 'Active Orders',
      key: 'active_orders_count',
      render: (val) => (
        <span className="font-mono font-bold text-xs text-[#F4F4F6]">
          {val || 0} active
        </span>
      ),
    },
    {
      header: 'NFC Terminal Simulator',
      key: 'actions',
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => handleSimulateScan(row)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#24242B] border border-[#D2F822]/30 text-xs font-bold text-[#D2F822] hover:bg-[#D2F822] hover:text-[#121215] transition-all"
        >
          <Radio className="w-3.5 h-3.5" /> Simulate Scan
        </button>
      ),
    },
  ];

  const logColumns = [
    {
      header: 'Timestamp',
      key: 'timestamp',
      render: (val) => (
        <span className="font-mono text-[11px] text-[#8E8E98]">
          {val ? new Date(val).toLocaleTimeString() : '—'}
        </span>
      ),
    },
    {
      header: 'Worker',
      key: 'user_name',
      render: (val, row) => (
        <span className="text-xs font-semibold text-[#F4F4F6]">
          {val || `User #${row.user_id}`}
        </span>
      ),
    },
    {
      header: 'Event Type',
      key: 'type',
      render: (val) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${val === 'check_in' ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30' : 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'}`}>
          {val === 'check_in' ? 'CHECK-IN' : 'CHECK-OUT'}
        </span>
      ),
    },
    {
      header: 'NFC Badge UID',
      key: 'nfc_uid',
      render: (val) => (
        <span className="font-mono text-xs text-[#8E8E98]">
          {val || '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Worker Floor Presence & Attendance"
        description="Real-time NFC entrance badge verification and worker task assignment monitor."
        breadcrumbs={[{ label: 'Admin' }, { label: 'Attendance' }]}
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
            <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
            {presentCount} / {workers.length} Workers On Site
          </span>
        }
        actions={
          <button
            onClick={loadData}
            className="flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#24242B] border border-white/[0.08] text-xs font-semibold text-[#8E8E98] hover:text-[#F4F4F6] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        }
      />

      {/* Workers Table with Scan Simulator */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-[#F4F4F6] flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-[#D2F822]" /> Active Floor Worker Presence
        </h3>
        <DataTable
          columns={workerColumns}
          data={workers}
          searchable
          searchPlaceholder="Filter workers by name or card..."
        />
      </div>

      {/* Attendance History Log */}
      <div className="space-y-3 pt-4 border-t border-white/[0.06]">
        <h3 className="text-sm font-bold text-[#F4F4F6]">
          Recent Attendance Check-in Logs
        </h3>
        <DataTable
          columns={logColumns}
          data={attendanceLogs}
          searchable
          searchPlaceholder="Search attendance log..."
          pageSize={5}
        />
      </div>
    </div>
  );
}
