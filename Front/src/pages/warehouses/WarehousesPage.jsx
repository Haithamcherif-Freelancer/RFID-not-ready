import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { MOCK_WAREHOUSES, MOCK_EXIT_ZONES } from '../../data/mockData';
import { useNotifications } from '../../context/NotificationContext';
import { Warehouse, Plus, MapPin, Layers, Users2, ArrowRight } from 'lucide-react';

export function WarehousesPage() {
  const [warehouses, setWarehouses] = useState(MOCK_WAREHOUSES);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { addToast } = useNotifications();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouse Facilities & Zones"
        description="Physical plant topology, automated Pick-to-Light bays, and NFC exit zones from database."
        breadcrumbs={[{ label: 'Warehouses' }]}
        actions={
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 h-9 px-4 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] text-xs font-bold transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
          >
            <Plus className="h-4 w-4" />
            Add Facility
          </button>
        }
      />

      {/* Exit Zones Quick Overview (from `exit_zones` table) */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#F4F4F6] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#D2F822]" />
            NFC Monitored Exit Zones (`exit_zones`)
          </h3>
          <span className="text-xs text-[#8E8E98] font-mono">2 Registered Endpoints</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {MOCK_EXIT_ZONES.map((ez) => (
            <div
              key={ez.id}
              className="p-3.5 rounded-xl bg-[#24242B] border border-white/[0.06] flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-bold text-[#F4F4F6]">{ez.zone_name}</p>
                <p className="text-xs text-[#8E8E98] font-mono mt-0.5">NFC Tag: <span className="text-[#D2F822] font-bold">{ez.nfc_tag_uid}</span></p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-[#D2F822]/10 text-[#D2F822] border border-[#D2F822]/30 font-mono font-bold">
                {ez.activeOrders} Active Outbound
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {warehouses.map((wh) => (
          <div
            key={wh.id}
            className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-6 shadow-sm space-y-6"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-[#24242B] text-[#D2F822] border border-white/[0.08] flex items-center justify-center shrink-0">
                  <Warehouse className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#F4F4F6] font-sans">{wh.name}</h3>
                  <p className="text-xs text-[#8E8E98] flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 text-[#5A5A65]" /> {wh.address}
                  </p>
                </div>
              </div>
              <StatusBadge status={wh.status} size="sm" />
            </div>

            {/* Capacity Progress */}
            <div>
              <ProgressBar
                value={wh.occupied}
                max={wh.capacity}
                label="Physical Storage Utilization"
                color={wh.occupancyRate > 80 ? 'amber' : 'lime'}
                size="md"
              />
              <div className="mt-2 flex justify-between text-xs font-mono text-[#8E8E98]">
                <span>Occupied: {wh.occupied.toLocaleString()} units</span>
                <span>Max: {wh.capacity.toLocaleString()} units</span>
              </div>
            </div>

            {/* Zones Grid */}
            <div>
              <h4 className="text-xs uppercase tracking-wider font-mono font-bold text-[#8E8E98] mb-3 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#D2F822]" />
                Configured Storage Zones ({wh.zones?.length || 0})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {wh.zones?.map((zone) => (
                  <div
                    key={zone.id}
                    className="p-3.5 rounded-xl bg-[#24242B] border border-white/[0.05] text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#D2F822]">{zone.code}</span>
                      <span className="font-mono text-[10px] text-[#8E8E98]">{zone.utilization}% full</span>
                    </div>
                    <p className="font-semibold text-[#F4F4F6] truncate">{zone.name}</p>
                    <p className="text-[10px] text-[#8E8E98]">{zone.locationsCount} Pick-to-Light Shelves</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Stats */}
            <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#8E8E98] font-mono">
              <span className="flex items-center gap-1.5">
                <Users2 className="h-3.5 w-3.5 text-emerald-400" />
                {wh.activeWorkers} Assigned Pickers
              </span>
              <button
                onClick={() => setSelectedWarehouse(wh)}
                className="font-sans font-semibold text-[#D2F822] hover:underline flex items-center gap-1"
              >
                Manage Zones <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Warehouse Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Warehouse Facility"
        description="Register a new automated fulfillment facility in the system."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setIsAddModalOpen(false);
            addToast('Warehouse facility registered successfully', 'success');
          }}
          className="space-y-4 text-xs"
        >
          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">Facility Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Usine Nord - Dépôt Pièces Rechange"
              className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">Facility Code</label>
              <input
                type="text"
                required
                placeholder="WH-NORD-03"
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
            </div>
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">Max Capacity (units)</label>
              <input
                type="number"
                required
                placeholder="1500"
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">Address / Plant Sector</label>
            <input
              type="text"
              required
              placeholder="e.g. Zone Industrielle Sud, Bâtiment C"
              className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60"
            />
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
              Create Facility
            </button>
          </div>
        </form>
      </Modal>

      {/* Manage Zones Modal */}
      <Modal
        isOpen={!!selectedWarehouse}
        onClose={() => setSelectedWarehouse(null)}
        title={`Zones & Shelf Layout — ${selectedWarehouse?.name}`}
        description="Inspect Pick-to-Light shelf addressing and capacity utilization by zone."
      >
        <div className="space-y-3 text-xs max-h-72 overflow-y-auto pr-1">
          {selectedWarehouse?.zones?.map((z) => (
            <div
              key={z.id}
              className="p-3.5 rounded-xl bg-[#24242B] border border-white/[0.06] flex items-center justify-between"
            >
              <div>
                <span className="font-mono font-bold text-[#D2F822]">{z.code}</span>
                <p className="font-semibold text-[#F4F4F6]">{z.name}</p>
                <p className="text-[10px] text-[#8E8E98]">{z.locationsCount} Shelf Location Units</p>
              </div>
              <span className="font-mono font-bold text-sm text-[#38BDF8]">{z.utilization}% occupied</span>
            </div>
          ))}
        </div>
        <div className="flex justify-end pt-4 border-t border-white/[0.06] mt-4">
          <button
            onClick={() => setSelectedWarehouse(null)}
            className="px-4 py-2 rounded-xl bg-[#24242B] hover:bg-[#2C2C34] text-[#F4F4F6] font-semibold border border-white/[0.08] transition-colors"
          >
            Done
          </button>
        </div>
      </Modal>
    </div>
  );
}
