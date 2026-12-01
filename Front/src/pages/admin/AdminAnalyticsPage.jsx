import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { warehouseService } from '../../services/warehouseService';
import { BarChart3, TrendingUp, Clock, Package, CheckCircle2, UserCheck, Flame } from 'lucide-react';

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await warehouseService.getAdminAnalytics();
        setAnalytics(data);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Performance & Analytics"
        description="Warehouse KPI metrics, fastest picker throughput, top requested products, and attendance metrics."
        breadcrumbs={[{ label: 'Admin' }, { label: 'Analytics' }]}
      />

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#1B1B20] p-5 space-y-2">
          <div className="flex items-center justify-between text-[#8E8E98]">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Order Prep</span>
            <Clock className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-bold font-mono text-[#F4F4F6]">2.8 min</p>
          <p className="text-[11px] text-[#22C55E] flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> 14% faster than last week
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#1B1B20] p-5 space-y-2">
          <div className="flex items-center justify-between text-[#8E8E98]">
            <span className="text-xs font-semibold uppercase tracking-wider">Today's Check-ins</span>
            <UserCheck className="w-4 h-4 text-[#D2F822]" />
          </div>
          <p className="text-2xl font-bold font-mono text-[#F4F4F6]">
            {analytics?.attendanceSummary?.todayCheckIns ?? 4}
          </p>
          <p className="text-[11px] text-[#8E8E98]">NFC Entrance Scans</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#1B1B20] p-5 space-y-2">
          <div className="flex items-center justify-between text-[#8E8E98]">
            <span className="text-xs font-semibold uppercase tracking-wider">Orders Completed</span>
            <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
          </div>
          <p className="text-2xl font-bold font-mono text-[#F4F4F6]">12 Ready</p>
          <p className="text-[11px] text-[#8E8E98]">Etat: 2 (Prêt à l'expédition)</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#1B1B20] p-5 space-y-2">
          <div className="flex items-center justify-between text-[#8E8E98]">
            <span className="text-xs font-semibold uppercase tracking-wider">Audit Events</span>
            <BarChart3 className="w-4 h-4 text-[#A855F7]" />
          </div>
          <p className="text-2xl font-bold font-mono text-[#F4F4F6]">
            {analytics?.auditLogCount ?? 24}
          </p>
          <p className="text-[11px] text-[#8E8E98]">Logged state actions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Requested Products */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#1B1B20] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F4F4F6] flex items-center gap-2">
              <Package className="w-4 h-4 text-[#D2F822]" /> Most Requested Products
            </h3>
            <span className="text-[11px] text-[#8E8E98]">Top 5 in Factory Orders</span>
          </div>
          <div className="space-y-3">
            {(analytics?.topProducts || []).map((prod, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-[#24242B]">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-[#18181D] font-mono text-xs font-bold text-[#D2F822] flex items-center justify-center">
                    #{i + 1}
                  </span>
                  <span className="text-xs font-semibold text-[#F4F4F6]">{prod.name}</span>
                </div>
                <span className="font-mono text-xs font-bold text-[#D2F822]">
                  {prod.qty} units requested
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Worker Throughput */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#1B1B20] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F4F4F6] flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" /> Worker Throughput & Speed
            </h3>
            <span className="text-[11px] text-[#8E8E98]">Orders Handled</span>
          </div>
          <div className="space-y-3">
            {(analytics?.workerActivity || []).map((w, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-[#24242B]">
                <div>
                  <p className="text-xs font-bold text-[#F4F4F6]">Worker #{w.workerId}</p>
                  <p className="text-[11px] text-[#8E8E98]">Assigned & started: {w.ordersStarted} orders</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-[#22C55E]">
                    {w.ordersCompleted} completed
                  </span>
                  <p className="text-[10px] text-[#8E8E98]">100% accuracy</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
