import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { useNotifications } from '../../context/NotificationContext';
import { Save, Radio, Sliders, Database } from 'lucide-react';

export function SettingsPage() {
  const { addToast } = useNotifications();
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [sessionTimeout, setSessionTimeout] = useState('8');
  const [dbName, setDbName] = useState('ah-werehouse');
  const [dbHost, setDbHost] = useState('127.0.0.1');

  const handleSave = (e) => {
    e.preventDefault();
    addToast('Warehouse parameters and database synchronization saved successfully', 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="System Parameters & Configuration"
        description="Configure operational thresholds, Pick-to-Light hardware topics, and MariaDB `ah-werehouse` parameters."
        breadcrumbs={[{ label: 'Settings' }]}
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Database Configuration Card */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.06]">
            <Database className="h-5 w-5 text-[#D2F822]" />
            <h3 className="font-bold text-sm text-[#F4F4F6] font-sans">
              MariaDB Database Sync (`ah-werehouse.sql`)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">
                Database Name
              </label>
              <input
                type="text"
                value={dbName}
                onChange={(e) => setDbName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
              <span className="text-[10px] text-[#8E8E98] mt-1 block">
                Target schema: `ah-werehouse` (16 products, 4 users, 2 exit zones)
              </span>
            </div>

            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">
                Host & Port
              </label>
              <input
                type="text"
                value={`${dbHost}:3306`}
                onChange={(e) => setDbHost(e.target.value.split(':')[0])}
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
              <span className="text-[10px] text-[#8E8E98] mt-1 block">
                Default XAMPP / MariaDB endpoint
              </span>
            </div>
          </div>
        </div>

        {/* Operational Thresholds */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.06]">
            <Sliders className="h-5 w-5 text-[#D2F822]" />
            <h3 className="font-bold text-sm text-[#F4F4F6] font-sans">
              Warehouse Operational Thresholds
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">
                Global Default Low Stock Threshold (`min_threshold`)
              </label>
              <input
                type="number"
                min="1"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
              <span className="text-[10px] text-[#8E8E98] mt-1 block">
                Default in `products` table is 5 units
              </span>
            </div>

            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">
                Picking Session Idle Timeout (hours)
              </label>
              <input
                type="number"
                min="1"
                max="72"
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
              <span className="text-[10px] text-[#8E8E98] mt-1 block">
                Pick-to-Light LEDs auto-sleep after idle timeout
              </span>
            </div>
          </div>
        </div>

        {/* Hardware & IoT Configuration */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <Radio className="h-5 w-5 text-[#38BDF8]" />
              <h3 className="font-bold text-sm text-[#F4F4F6] font-sans">
                ESP32 & Pick-to-Light Hardware Topology
              </h3>
            </div>
            <span className="text-[10px] uppercase font-mono px-2.5 py-0.5 rounded-full bg-[#D2F822]/10 text-[#D2F822] border border-[#D2F822]/30 font-bold">
              16 LED Channels Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[#8E8E98] block mb-1">Pick-to-Light Command Topic</span>
              <span className="font-mono text-xs px-3 py-2 rounded-xl bg-[#18181D] border border-white/[0.06] block text-[#D2F822]">
                warehouse/picking/led/command
              </span>
            </div>
            <div>
              <span className="text-[#8E8E98] block mb-1">NFC / RFID Inbound Scan Topic</span>
              <span className="font-mono text-xs px-3 py-2 rounded-xl bg-[#18181D] border border-white/[0.06] block text-emerald-400">
                warehouse/rfid/scan
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-bold text-xs transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)] active:scale-95"
          >
            <Save className="h-4 w-4" /> Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
