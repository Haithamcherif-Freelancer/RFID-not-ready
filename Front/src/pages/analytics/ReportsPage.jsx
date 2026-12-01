import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  MOCK_ORDERS_CHART,
  MOCK_STOCK_MOVEMENT_CHART,
  MOCK_ORDER_STATUS_DISTRIBUTION,
} from '../../data/mockData';
import { useNotifications } from '../../context/NotificationContext';
import { Download, Calendar, TrendingUp, Zap, CheckCircle2 } from 'lucide-react';

export function ReportsPage() {
  const { addToast } = useNotifications();
  const [dateRange, setDateRange] = useState('Last 30 Days');

  const handleExportCsv = (reportName) => {
    addToast(`Exporting ${reportName} dataset as CSV...`, 'info');
    setTimeout(() => {
      const csvData = "Metric,Value,Date\nFulfillment_Rate,98.4%,2026-11-18\nAverage_Pick_Time,2.3min,2026-11-18\nRFID_Read_Accuracy,100%,2026-11-18";
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ah-warehouse-${reportName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      addToast(`Downloaded ${reportName}.csv`, 'success');
    }, 600);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics & Telemetry Reports"
        description="Comprehensive operational insights, Pick-to-Light cycle efficiency, and outbound fulfillment rates."
        breadcrumbs={[{ label: 'Reports' }]}
        actions={
          <div className="flex items-center gap-2">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="h-9 px-3 rounded-xl bg-[#1B1B20] border border-white/[0.08] text-xs font-semibold text-[#F4F4F6] focus:outline-none focus:border-[#D2F822]/60"
            >
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="This Quarter">This Quarter</option>
              <option value="Year to Date">Year to Date</option>
            </select>

            <button
              onClick={() => handleExportCsv('Full Warehouse Telemetry')}
              className="flex items-center gap-2 h-9 px-4 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] text-xs font-bold transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>
        }
      />

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-5 shadow-sm">
          <span className="text-xs text-[#8E8E98] uppercase font-mono tracking-wider">Average Pick Duration</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-[#D2F822]">2.3 min</span>
            <span className="text-xs text-emerald-400 font-semibold">-48% vs Baseline</span>
          </div>
          <p className="mt-2 text-xs text-[#8E8E98]">Assisted by dynamic Pick-to-Light guidance</p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-5 shadow-sm">
          <span className="text-xs text-[#8E8E98] uppercase font-mono tracking-wider">NFC/RFID Verification Rate</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-emerald-400">100.0%</span>
            <span className="text-xs text-[#D2F822] font-semibold">Zero Mis-picks</span>
          </div>
          <p className="mt-2 text-xs text-[#8E8E98]">Hardware tag verification before item removal</p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-5 shadow-sm">
          <span className="text-xs text-[#8E8E98] uppercase font-mono tracking-wider">Order Dispatch SLA</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-[#38BDF8]">99.2%</span>
            <span className="text-xs text-[#38BDF8] font-semibold">+3.4% MoM</span>
          </div>
          <p className="mt-2 text-xs text-[#8E8E98]">Orders staged at Exit Zones within target window</p>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Inbound vs Outbound Movement */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-[#F4F4F6] font-sans">
                Weekly Inventory Flow
              </h3>
              <p className="text-xs text-[#8E8E98] mt-0.5">Inbound replenishment units vs Outbound dispatch units</p>
            </div>
            <button
              onClick={() => handleExportCsv('Weekly Flow')}
              className="text-xs text-[#D2F822] hover:underline flex items-center gap-1 font-semibold"
            >
              <Download className="h-3 w-3" /> CSV
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_STOCK_MOVEMENT_CHART} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="day" stroke="#5A5A65" fontSize={11} tickLine={false} />
                <YAxis stroke="#5A5A65" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1B1B20',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '16px',
                    color: '#F4F4F6',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="inbound" fill="#38BDF8" radius={[6, 6, 0, 0]} name="Inbound Units" />
                <Bar dataKey="outbound" fill="#D2F822" radius={[6, 6, 0, 0]} name="Outbound Units" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Picking Time Reduction */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-[#F4F4F6] font-sans">
                Average Pick Speed Trend
              </h3>
              <p className="text-xs text-[#8E8E98] mt-0.5">Minutes per item pick line with Pick-to-Light acceleration</p>
            </div>
            <button
              onClick={() => handleExportCsv('Pick Speed Trend')}
              className="text-xs text-[#D2F822] hover:underline flex items-center gap-1 font-semibold"
            >
              <Download className="h-3 w-3" /> CSV
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_ORDERS_CHART} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="limeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D2F822" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#D2F822" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="#5A5A65" fontSize={11} tickLine={false} />
                <YAxis stroke="#5A5A65" fontSize={11} tickLine={false} domain={[1, 5]} />
                <Tooltip
                  formatter={(val) => [`${val} min`, 'Pick Speed']}
                  contentStyle={{
                    backgroundColor: '#1B1B20',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '16px',
                    color: '#F4F4F6',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pickingTime"
                  stroke="#D2F822"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#limeGrad)"
                  name="Pick Time (min)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Status Breakdown Section */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-6 shadow-sm">
        <h3 className="text-base font-bold text-[#F4F4F6] font-sans mb-1">
          Fulfillment Status Distribution
        </h3>
        <p className="text-xs text-[#8E8E98] mb-4">Overall orders lifecycle progress across plant operations</p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {MOCK_ORDER_STATUS_DISTRIBUTION.map((item) => (
            <div key={item.name} className="p-4 rounded-xl bg-[#24242B] border border-white/[0.05]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#8E8E98]">{item.name}</span>
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
              </div>
              <p className="text-2xl font-black font-mono text-[#F4F4F6]">{item.value}%</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
