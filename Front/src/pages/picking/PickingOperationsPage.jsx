import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MOCK_PICKING_SESSIONS } from '../../data/mockData';
import { useNotifications } from '../../context/NotificationContext';
import {
  Radio,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Box,
} from 'lucide-react';

export function PickingOperationsPage() {
  const [session, setSession] = useState(MOCK_PICKING_SESSIONS[0]);
  const [isScanning, setIsScanning] = useState(false);
  const { addToast } = useNotifications();

  // Find current pending task
  const currentTaskIndex = session.tasks.findIndex((t) => t.status === 'PENDING');
  const activeTask = currentTaskIndex !== -1 ? session.tasks[currentTaskIndex] : null;

  const handleSimulateScan = () => {
    if (!activeTask) {
      addToast('All tasks in this session are already completed!', 'info');
      return;
    }

    setIsScanning(true);
    addToast(`Scanning RFID reader at Bay ${activeTask.locationCode}...`, 'info');

    setTimeout(() => {
      setIsScanning(false);

      // Update task to PICKED and turn LED OFF
      const updatedTasks = session.tasks.map((t, idx) =>
        idx === currentTaskIndex
          ? {
              ...t,
              status: 'PICKED',
              pickedQty: t.qtyToPick,
              ledColor: 'OFF',
              confirmedAt: new Date().toISOString(),
            }
          : t
      );

      // Light up next task if available
      const nextPendingIdx = updatedTasks.findIndex((t) => t.status === 'PENDING');
      if (nextPendingIdx !== -1) {
        updatedTasks[nextPendingIdx].ledColor = 'GREEN';
      }

      const allDone = updatedTasks.every((t) => t.status === 'PICKED');

      setSession((prev) => ({
        ...prev,
        status: allDone ? 'COMPLETED' : 'IN_PROGRESS',
        pickedTasks: updatedTasks.filter((t) => t.status === 'PICKED').length,
        activeLedLocation: nextPendingIdx !== -1 ? updatedTasks[nextPendingIdx].locationCode : null,
        tasks: updatedTasks,
      }));

      addToast(
        `RFID Match: Tag ${activeTask.rfidTag} verified. LED #${activeTask.ledIndex} turned OFF.`,
        'success'
      );

      if (allDone) {
        addToast(`Picking session ${session.id} fully completed! Order ready for dispatch.`, 'success');
      }
    }, 900);
  };

  const handleResetDemo = () => {
    setSession(MOCK_PICKING_SESSIONS[0]);
    addToast('Picking session state reset for demonstration', 'info');
  };

  const progressPercent = Math.round((session.pickedTasks / session.totalTasks) * 100);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automated Pick-to-Light Operations"
        description="Real-time optical shelf guidance and contactless RFID item verification floor terminal."
        breadcrumbs={[{ label: 'Picking Operations' }]}
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#D2F822]/15 text-[#D2F822] border border-[#D2F822]/30 animate-pulse">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D2F822]" />
            Pick-to-Light Active
          </span>
        }
        actions={
          <button
            onClick={handleResetDemo}
            className="flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#24242B] border border-white/[0.08] text-xs font-semibold text-[#8E8E98] hover:text-[#F4F4F6] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
          </button>
        }
      />

      {/* ── Active Session Overview Card ── */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-extrabold text-[#F4F4F6] font-mono">
                {session.id}
              </h2>
              <StatusBadge status={session.status} />
            </div>
            <p className="text-xs text-[#8E8E98] mt-1">
              {session.orderRef} · Assigned Picker: <span className="font-semibold text-[#D2F822]">{session.workerName}</span>
            </p>
          </div>

          <div className="w-full md:w-64">
            <ProgressBar
              value={session.pickedTasks}
              max={session.totalTasks}
              label={`Completed ${session.pickedTasks} of ${session.totalTasks} items`}
              color={progressPercent === 100 ? 'lime' : 'cyan'}
            />
          </div>
        </div>

        {/* ── Pick-to-Light Interactive Stage ── */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Target Shelf */}
          <div className="lg:col-span-2 rounded-2xl border border-[#D2F822]/30 bg-[#24242B] p-6 shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D2F822]/15 text-[#D2F822] font-mono text-xs font-bold border border-[#D2F822]/30">
                  <Lightbulb className="h-3.5 w-3.5 text-[#D2F822]" />
                  OPTICAL PICK TARGET
                </span>
                <span className="text-xs text-[#8E8E98] font-mono">ESP32 WS2812B Controller</span>
              </div>

              {activeTask ? (
                <div className="space-y-5">
                  <div>
                    <span className="text-xs uppercase font-mono tracking-widest text-[#8E8E98]">
                      Proceed to Shelf Location
                    </span>
                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                      <span className="text-3xl sm:text-5xl font-black font-mono tracking-tight text-[#D2F822]">
                        {activeTask.locationCode}
                      </span>
                      {/* Virtual Glowing LED Indicator */}
                      <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D2F822]/20 text-[#D2F822] border border-[#D2F822]/40 font-mono font-bold text-xs shadow-[0_0_15px_rgba(210,248,34,0.3)] animate-pulse">
                        <span className="h-2 w-2 rounded-full bg-[#D2F822]" />
                        LED ILLUMINATED: GREEN (INDEX #{activeTask.ledIndex})
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#18181D] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {activeTask.image ? (
                        <div className="w-16 h-16 rounded-xl bg-[#24242B] border border-white/10 p-2 flex items-center justify-center shrink-0">
                          <img
                            src={activeTask.image}
                            alt={activeTask.productName}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-[#24242B] border border-white/10 flex items-center justify-center shrink-0 text-[#D2F822]">
                          <Box className="w-8 h-8" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-base text-[#F4F4F6]">{activeTask.productName}</p>
                        <p className="text-xs text-[#8E8E98] font-mono mt-0.5">
                          SKU: {activeTask.sku} · RFID: {activeTask.rfidTag}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-[#8E8E98] uppercase font-mono tracking-wider block">Quantity to Pick</span>
                      <span className="text-3xl font-black font-mono text-[#D2F822]">
                        {activeTask.qtyToPick} <span className="text-sm font-sans font-normal text-[#8E8E98]">units</span>
                      </span>
                    </div>
                  </div>

                  {/* Interactive RFID Trigger */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                    <button
                      onClick={handleSimulateScan}
                      disabled={isScanning}
                      className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2.5 h-12 px-6 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-extrabold text-sm transition-all shadow-[0_0_20px_rgba(210,248,34,0.25)] active:scale-95 disabled:opacity-50"
                    >
                      <Radio className={`h-5 w-5 ${isScanning ? 'animate-spin' : ''}`} />
                      {isScanning ? 'Verifying RFID Tag...' : 'Simulate RFID Contactless Scan'}
                    </button>
                    <span className="text-[11px] text-[#8E8E98] text-center sm:text-left">
                      Tapping scan verifies item UID & clears Pick-to-Light LED
                    </span>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center space-y-3">
                  <div className="h-16 w-16 mx-auto rounded-full bg-[#D2F822]/10 text-[#D2F822] flex items-center justify-center border border-[#D2F822]/30">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-bold text-[#F4F4F6] font-sans">Picking Session Completed</h3>
                  <p className="text-xs text-[#8E8E98] max-w-md mx-auto">
                    All items verified by RFID. LEDs turned OFF. Order is ready at Exit Zone dispatch staging dock.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Session Tasks Progress Tracker */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#18181D] p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#F4F4F6] uppercase tracking-wider font-mono mb-3">
                Session Task Queue
              </h3>
              <div className="space-y-3">
                {session.tasks.map((t, idx) => (
                  <div
                    key={t.id}
                    className={`p-3 rounded-xl border transition-all ${
                      t.status === 'PICKED'
                        ? 'bg-emerald-500/5 border-emerald-500/20'
                        : t.status === 'PENDING' && idx === currentTaskIndex
                        ? 'bg-[#D2F822]/15 border-[#D2F822]/40 shadow-[0_0_15px_rgba(210,248,34,0.15)]'
                        : 'bg-[#24242B] border-white/[0.06] opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-[#D2F822]">{t.locationCode}</span>
                      <StatusBadge status={t.status} size="sm" />
                    </div>
                    <p className="text-xs font-semibold text-[#F4F4F6] mt-1 truncate">
                      {t.productName}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#8E8E98] font-mono">
                      <span>Pick: {t.qtyToPick} pcs</span>
                      <span>LED: {t.ledColor}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.06] text-xs text-[#8E8E98]">
              <div className="flex items-center justify-between font-mono">
                <span>Accuracy Telemetry:</span>
                <span className="text-[#D2F822] font-bold">100.0%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
