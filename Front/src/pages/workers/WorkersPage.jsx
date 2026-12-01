import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { MOCK_WORKERS } from '../../data/mockData';
import { useNotifications } from '../../context/NotificationContext';
import { Users2, Plus, Radio, MapPin, CheckCircle2, ShieldCheck } from 'lucide-react';

export function WorkersPage() {
  const [workers, setWorkers] = useState(MOCK_WORKERS);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { addToast } = useNotifications();

  const handleUpdateStatus = (worker, newStatus) => {
    setWorkers((prev) =>
      prev.map((w) => (w.id === worker.id ? { ...w, status: newStatus } : w))
    );
    addToast(`Worker ${worker.name} status updated to ${newStatus}`, 'success');
    setSelectedWorker(null);
  };

  const handleTogglePresence = (worker) => {
    const nextPresence = worker.isPresent ? 0 : 1;
    setWorkers((prev) =>
      prev.map((w) => (w.id === worker.id ? { ...w, isPresent: nextPresence } : w))
    );
    addToast(
      `Worker ${worker.name} NFC presence toggled: ${nextPresence ? 'PRESENT (Checked In)' : 'ABSENT (Checked Out)'}`,
      'info'
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personnel & NFC Badge Authorization"
        description="Warehouse operators, management team, and contactless NFC authentication profiles from MariaDB `users` table."
        breadcrumbs={[{ label: 'Workers' }]}
        actions={
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 h-9 px-4 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] text-xs font-bold transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
          >
            <Plus className="h-4 w-4" />
            Add Personnel
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {workers.map((worker) => (
          <div
            key={worker.id}
            className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-5 shadow-sm space-y-4 hover:border-[#D2F822]/40 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="relative">
                  <img
                    src={worker.avatar}
                    alt={worker.name}
                    className="h-12 w-12 rounded-xl object-cover ring-2 ring-white/10"
                  />
                  <span
                    className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#1B1B20] ${worker.isPresent ? 'bg-[#D2F822]' : 'bg-[#EF4444]'
                      }`}
                    title={worker.isPresent ? 'Present (NFC Badged)' : 'Absent'}
                  />
                </div>
                <StatusBadge status={worker.status} size="sm" />
              </div>

              <div className="mt-3">
                <h3 className="text-base font-bold text-[#F4F4F6] font-sans">{worker.name}</h3>
                <p className="text-xs text-[#D2F822] font-medium">{worker.role}</p>
                <p className="text-[11px] text-[#8E8E98] mt-0.5">{worker.email}</p>
              </div>

              <div className="mt-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between text-[#8E8E98] font-mono text-[11px] p-2.5 rounded-xl bg-[#24242B] border border-white/[0.05]">
                  <span className="flex items-center gap-1.5">
                    <Radio className="h-3.5 w-3.5 text-[#D2F822]" />
                    NFC Badge:
                  </span>
                  <span className="font-bold text-[#F4F4F6]">{worker.rfidBadgeId}</span>
                </div>

                <div className="flex items-center gap-1.5 text-[#8E8E98] text-xs">
                  <MapPin className="h-3.5 w-3.5 text-[#5A5A65]" />
                  <span className="truncate">{worker.activeZone}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-[#8E8E98] block">NFC Presence</span>
                <button
                  onClick={() => handleTogglePresence(worker)}
                  className={`font-mono text-xs font-bold hover:underline ${worker.isPresent ? 'text-[#D2F822]' : 'text-slate-500'
                    }`}
                >
                  {worker.isPresent ? '● Present' : '○ Absent'}
                </button>
              </div>
              <button
                onClick={() => setSelectedWorker(worker)}
                className="px-3 py-1.5 rounded-lg bg-[#24242B] hover:bg-[#2C2C34] text-[#D2F822] font-semibold border border-white/[0.06] transition-colors"
              >
                Status
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Change Status Modal */}
      <Modal
        isOpen={!!selectedWorker}
        onClose={() => setSelectedWorker(null)}
        title={`Operational Status — ${selectedWorker?.name}`}
        description="Override or sync worker availability state on the warehouse floor."
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#8E8E98]">Select new floor operational status:</p>
          <div className="grid grid-cols-3 gap-2.5">
            {['AVAILABLE', 'BUSY', 'OFFLINE'].map((st) => (
              <button
                key={st}
                onClick={() => handleUpdateStatus(selectedWorker, st)}
                className={`py-3 px-2 rounded-xl border text-center font-bold tracking-wider font-mono transition-all ${selectedWorker?.status === st
                    ? 'bg-[#D2F822]/15 text-[#D2F822] border-[#D2F822]'
                    : 'bg-[#24242B] border-white/[0.08] text-[#8E8E98] hover:text-[#F4F4F6]'
                  }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* Add Worker Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Floor Personnel Profile"
        description="Issue an NFC/RFID authorized credential profile matching `users` table."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setIsAddModalOpen(false);
            addToast('Personnel profile created and NFC card provisioned', 'success');
          }}
          className="space-y-4 text-xs"
        >
          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Worker Zied"
              className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">Email</label>
              <input
                type="email"
                required
                placeholder="worker3@ah.tn"
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
            </div>
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">Role</label>
              <select className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60">
                <option value="worker">Worker (Floor Operator)</option>
                <option value="chef">Chef (Supervisor)</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">NFC Card UID</label>
              <input
                type="text"
                required
                placeholder="B3:C4:D5:E6"
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
            </div>
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">Initial Zone Assignment</label>
              <select className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60">
                <option value="Zone Sortie A">Zone Sortie A - Usine Nord</option>
                <option value="Zone Sortie B">Zone Sortie B - Usine Sud</option>
                <option value="Bay 1">Pick-to-Light Bay 1</option>
                <option value="Bay 2">Pick-to-Light Bay 2</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-white/[0.08] text-[#8E8E98] hover:text-[#F4F4F6] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-bold transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
            >
              Provision Personnel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
