import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  Search,
  SlidersHorizontal,
  Bell,
  MoreHorizontal,
  Box,
  CheckCircle2,
  PackageCheck,
  Calendar,
  Layers,
  Sparkles,
  ArrowUp,
  ExternalLink,
  Wrench,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  MOCK_PRODUCTS,
  MOCK_WAREHUB_ORDERS,
  MOCK_TOP_SELLING_CHART,
} from '../../data/mockData';
import { Modal } from '../../components/common/Modal';
import { Link, useNavigate } from 'react-router-dom';

export function DashboardOverviewPage() {
  const navigate = useNavigate();
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isSpaceModalOpen, setIsSpaceModalOpen] = useState(false);
  const [isForkliftModalOpen, setIsForkliftModalOpen] = useState(false);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [selectedProductModal, setSelectedProductModal] = useState(null);
  const [selectedOrderModal, setSelectedOrderModal] = useState(null);

  // Take the 13 products with their actual photos
  const showcaseProducts = MOCK_PRODUCTS.slice(0, 13);

  // Display 3 at a time in the top product cards
  const visibleProducts = [
    showcaseProducts[activePhotoIndex % showcaseProducts.length],
    showcaseProducts[(activePhotoIndex + 1) % showcaseProducts.length],
    showcaseProducts[(activePhotoIndex + 2) % showcaseProducts.length],
  ];

  const nextProducts = () => {
    setActivePhotoIndex((prev) => (prev + 1) % showcaseProducts.length);
  };

  const prevProducts = () => {
    setActivePhotoIndex((prev) => (prev - 1 + showcaseProducts.length) % showcaseProducts.length);
  };

  // Helper for generating vertical barcode ticks (78% capacity)
  const totalTicks = 32;
  const activeTicks = Math.round(totalTicks * 0.78);

  return (
    <div className="space-y-4 pb-8 font-sans selection:bg-[#D2F822] selection:text-black">
      {/* ── MAIN DASHBOARD GRID (MATCHING REFERENCE PHOTO EXACTLY) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* ── LEFT COLUMN (~32% width on desktop) ── */}
        <div className="lg:col-span-4 space-y-4">
          {/* Top 2 KPI Cards Side-by-side */}
          <div className="grid grid-cols-2 gap-3.5">
            {/* Total stock card */}
            <motion.div
              whileHover={{ y: -2 }}
              className="bg-[#1E1E24] border border-white/[0.06] rounded-2xl p-4 flex flex-col justify-between shadow-sm relative overflow-hidden group"
            >
              <div>
                <p className="text-xs text-[#8E8E98] font-medium">Total stock</p>
                <h3 className="text-2xl font-bold text-[#F4F4F6] mt-1 font-mono tracking-tight">
                  12,590
                </h3>
              </div>
              <div className="flex items-center justify-between mt-3.5">
                <span className="text-[11px] font-semibold text-[#D2F822] flex items-center gap-1 font-mono">
                  <ArrowUp className="w-3 h-3 stroke-[2.5]" /> 2% <span className="text-[#8E8E98] font-sans font-normal text-[10px]">this month</span>
                </span>
                <Link
                  to="/inventory"
                  title="View all inventory"
                  className="w-6 h-6 rounded-full bg-[#2A2A32] group-hover:bg-[#D2F822] group-hover:text-[#121215] flex items-center justify-center text-[#8E8E98] transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>

            {/* To be shipped card */}
            <motion.div
              whileHover={{ y: -2 }}
              className="bg-[#1E1E24] border border-white/[0.06] rounded-2xl p-4 flex flex-col justify-between shadow-sm relative overflow-hidden group"
            >
              <div>
                <p className="text-xs text-[#8E8E98] font-medium">To be shipped</p>
                <h3 className="text-2xl font-bold text-[#F4F4F6] mt-1 font-mono tracking-tight">
                  978
                </h3>
              </div>
              <div className="flex items-center justify-between mt-3.5">
                <span className="text-[11px] font-semibold text-[#D2F822] flex items-center gap-1 font-mono">
                  <ArrowUp className="w-3 h-3 stroke-[2.5]" /> 5.5% <span className="text-[#8E8E98] font-sans font-normal text-[10px]">this month</span>
                </span>
                <Link
                  to="/orders"
                  title="View order queue"
                  className="w-6 h-6 rounded-full bg-[#2A2A32] group-hover:bg-[#D2F822] group-hover:text-[#121215] flex items-center justify-center text-[#8E8E98] transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Warehouse Capacity Card */}
          <div className="bg-[#1E1E24] border border-white/[0.06] rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#F4F4F6]">Warehouse Capacity</h3>
              <Link to="/warehouses" className="text-[#8E8E98] hover:text-[#F4F4F6] transition-colors">
                <MoreHorizontal className="w-4 h-4" />
              </Link>
            </div>

            <div className="mt-2.5">
              <span className="text-2xl font-bold text-[#F4F4F6] font-mono tracking-tight">
                78 %
              </span>
            </div>

            {/* Barcode-style vertical ticks */}
            <div className="mt-3.5 flex items-center gap-[3px] overflow-hidden py-1">
              {Array.from({ length: totalTicks }).map((_, i) => (
                <div
                  key={i}
                  className={`h-5 w-1 rounded-full transition-colors duration-300 ${
                    i < activeTicks ? 'bg-[#D2F822]' : 'bg-[#2A2A33]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* ── BOLD NEON LIME ALLOCATION CARD (REFERENCE SIGNATURE CARD) ── */}
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="bg-[#D2F822] text-[#121215] rounded-2xl p-5 shadow-lg shadow-[#D2F822]/15 relative overflow-hidden"
          >
            <h3 className="text-base font-extrabold tracking-tight text-[#121215]">
              New product allocation
            </h3>
            <p className="text-xs text-[#121215]/80 mt-1.5 leading-relaxed font-medium max-w-xs">
              Quickly check the availability of storage spaces and allocate them efficiently
            </p>
            <div className="mt-4">
              <button
                onClick={() => setIsSpaceModalOpen(true)}
                className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#121215] hover:bg-black text-[#F4F4F6] text-xs font-semibold shadow-md transition-transform hover:scale-105 active:scale-95"
              >
                Check Space Availability
              </button>
            </div>
          </motion.div>

          {/* Forklift Inspection Card */}
          <div
            onClick={() => setIsForkliftModalOpen(true)}
            className="bg-[#1E1E24] hover:bg-[#25252C] border border-white/[0.06] rounded-2xl p-4 flex items-center justify-between shadow-sm cursor-pointer transition-colors"
          >
            <div>
              <p className="text-xs font-semibold text-[#F4F4F6]">Forklift Inspection</p>
              <p className="text-[11px] text-[#8E8E98] mt-0.5 font-mono">Due Date: Oct 30</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30">
              Upcoming
            </span>
          </div>
        </div>

        {/* ── RIGHT COLUMN (~68% width on desktop) ── */}
        <div className="lg:col-span-8 space-y-4">
          {/* ── ROW 1: 3 SHOWCASE PRODUCT CARDS (WITH REAL PHOTOS) ── */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-[#8E8E98] uppercase tracking-wider">
                Featured Catalog Hardware
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={prevProducts}
                  className="w-6 h-6 rounded-full bg-[#1E1E24] hover:bg-[#2A2A32] border border-white/[0.08] flex items-center justify-center text-[#8E8E98] hover:text-white transition-colors"
                  title="Previous items"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={nextProducts}
                  className="w-6 h-6 rounded-full bg-[#1E1E24] hover:bg-[#2A2A32] border border-white/[0.08] flex items-center justify-center text-[#8E8E98] hover:text-white transition-colors"
                  title="Next items"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <AnimatePresence mode="popLayout">
                {visibleProducts.map((prod, idx) => (
                  <motion.div
                    key={`${prod.id}-${idx}`}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ y: -3 }}
                    onClick={() => setSelectedProductModal(prod)}
                    className="bg-[#1E1E24] border border-white/[0.06] hover:border-[#D2F822]/40 rounded-2xl p-3.5 flex flex-col justify-between cursor-pointer transition-all group shadow-sm"
                  >
                    {/* Top Tag Badges */}
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#25252A] text-gray-300 border border-white/[0.05] truncate max-w-[110px]">
                        {prod.category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[#25252A] text-gray-400 border border-white/[0.05]">
                        {prod.locationCode}
                      </span>
                    </div>

                    {/* Centered Real Product Photo */}
                    <div className="h-28 flex items-center justify-center my-1 relative overflow-hidden rounded-xl bg-black/25 p-2 group-hover:bg-black/35 transition-colors">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="max-h-full max-w-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>

                    {/* Bottom Info */}
                    <div className="mt-2 pt-2 border-t border-white/[0.05] flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#F4F4F6] truncate max-w-[130px]">
                        {prod.name}
                      </p>
                      <span className="text-[11px] font-mono text-[#8E8E98] shrink-0">
                        {prod.itemsCount || prod.stock} items
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* ── ROW 2: STOCKS RUNNING LOW & TOP SELLING CHART ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Stocks Running Low Card */}
            <div className="bg-[#1E1E24] border border-white/[0.06] rounded-2xl p-4 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#F4F4F6]">Stocks running low</h3>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setIsRestockModalOpen(true)}
                    className="w-5 h-5 rounded-full bg-[#2A2A32] flex items-center justify-center text-[#8E8E98] hover:text-white transition-colors"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => setIsRestockModalOpen(true)}
                    className="w-5 h-5 rounded-full bg-[#2A2A32] flex items-center justify-center text-[#8E8E98] hover:text-white transition-colors"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="my-2.5">
                <span className="text-2xl font-bold text-[#F4F4F6] font-mono tracking-tight">
                  21 Products
                </span>
                <p className="text-[11px] text-[#8E8E98] mt-0.5">
                  Critical RFID replenishment required
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/[0.05]">
                {/* Horizontal mini tick indicator */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-3.5 w-1 rounded-full ${
                        i < 5 ? 'bg-[#D2F822]' : 'bg-[#2A2A33]'
                      }`}
                    />
                  ))}
                  <Box className="w-3.5 h-3.5 text-[#8E8E98] ml-1.5" />
                </div>

                <Link
                  to="/inventory"
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#D2F822] hover:bg-[#C2E815] text-[#121215] text-xs font-bold transition-all shadow-sm"
                >
                  Restock now <ChevronRight className="w-3 h-3 stroke-[2.5]" />
                </Link>
              </div>
            </div>

            {/* Top Selling Chart Card */}
            <div className="bg-[#1E1E24] border border-white/[0.06] rounded-2xl p-4 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-[#F4F4F6]">Top selling</h3>
                <div className="flex items-center gap-3 text-[10px] font-medium">
                  <span className="flex items-center gap-1 text-[#9D8DF1]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9D8DF1]" />
                    Health & Beauty
                  </span>
                  <span className="flex items-center gap-1 text-[#D2F822]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D2F822]" />
                    Electronics
                  </span>
                </div>
              </div>

              <div className="h-28 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={MOCK_TOP_SELLING_CHART}
                    margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9D8DF1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#9D8DF1" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="limeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#D2F822" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#D2F822" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="week"
                      stroke="#8E8E98"
                      fontSize={9}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#8E8E98"
                      fontSize={9}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `$${val / 1000}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1E1E24',
                        borderColor: 'rgba(255,255,255,0.08)',
                        borderRadius: '12px',
                        fontSize: '11px',
                        color: '#F4F4F6',
                      }}
                    />
                    <Area
                      type="natural"
                      dataKey="healthBeauty"
                      stroke="#9D8DF1"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#purpleGrad)"
                    />
                    <Area
                      type="natural"
                      dataKey="electronics"
                      stroke="#D2F822"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#limeGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* ── ROW 3: ORDERS TABLE (MATCHING PHOTO EXACTLY) ── */}
          <div className="bg-[#1E1E24] border border-white/[0.06] rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-sm font-bold text-[#F4F4F6]">Orders</h3>
              <Link
                to="/orders"
                className="text-xs font-semibold text-[#D2F822] hover:underline"
              >
                View all
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.06] text-[#8E8E98] font-medium">
                    <th className="pb-2.5 font-medium">Order ID</th>
                    <th className="pb-2.5 font-medium">Product</th>
                    <th className="pb-2.5 font-medium">Zone</th>
                    <th className="pb-2.5 font-medium">Category</th>
                    <th className="pb-2.5 font-medium">Cost</th>
                    <th className="pb-2.5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {MOCK_WAREHUB_ORDERS.map((ord) => {
                    const statusBadgeClass =
                      ord.status === 'Picked'
                        ? 'bg-[#D2F822]/15 text-[#D2F822] border border-[#D2F822]/30'
                        : ord.status === 'Packed'
                        ? 'bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30'
                        : 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30';

                    return (
                      <tr
                        key={ord.orderId}
                        onClick={() => setSelectedOrderModal(ord)}
                        className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                      >
                        <td className="py-2.5 font-mono text-[#F4F4F6] font-medium">
                          {ord.orderId}
                        </td>
                        <td className="py-2.5 text-[#F4F4F6] font-semibold">
                          {ord.product}
                        </td>
                        <td className="py-2.5 text-[#8E8E98] font-mono">
                          {ord.zone}
                        </td>
                        <td className="py-2.5 text-[#8E8E98]">
                          {ord.category}
                        </td>
                        <td className="py-2.5 font-mono font-bold text-[#F4F4F6]">
                          {ord.cost}
                        </td>
                        <td className="py-2.5 text-right">
                          <span
                            className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold ${statusBadgeClass}`}
                          >
                            {ord.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* ── SPACE ALLOCATION MODAL (TRIGGERED BY NEON CARD) ── */}
      <Modal
        isOpen={isSpaceModalOpen}
        onClose={() => setIsSpaceModalOpen(false)}
        title="Warehouse Space Allocation & Availability"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#8E8E98]">
            Automated RFID bay availability scan across active storage racks:
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { zone: 'Zone 01 (Furniture/Assembly)', free: '18 Bays', util: '82%', color: '#D2F822' },
              { zone: 'Zone F3 (Electronics)', free: '34 Bays', util: '66%', color: '#38BDF8' },
              { zone: 'Zone C5 (Home & Kitchen)', free: '9 Bays', util: '91%', color: '#F59E0B' },
              { zone: 'Zone H1 (Accessories & Safety)', free: '45 Bays', util: '55%', color: '#22C55E' },
            ].map((z) => (
              <div key={z.zone} className="p-3 rounded-xl bg-[#24242B] border border-white/5">
                <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                  <span>{z.zone}</span>
                  <span style={{ color: z.color }}>{z.util}</span>
                </div>
                <p className="text-[11px] text-[#8E8E98]">{z.free} free</p>
              </div>
            ))}
          </div>
          <div className="pt-2 flex justify-between items-center">
            <Link
              to="/warehouses"
              onClick={() => setIsSpaceModalOpen(false)}
              className="text-xs text-[#D2F822] hover:underline font-semibold"
            >
              Open Full Warehouse Layout →
            </Link>
            <button
              onClick={() => setIsSpaceModalOpen(false)}
              className="px-4 py-2 rounded-full bg-[#D2F822] text-[#121215] text-xs font-bold hover:bg-[#C2E815] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* ── FORKLIFT INSPECTION MODAL ── */}
      <Modal
        isOpen={isForkliftModalOpen}
        onClose={() => setIsForkliftModalOpen(false)}
        title="Forklift Equipment Inspection"
      >
        <div className="space-y-3.5 text-xs">
          <div className="p-3 rounded-xl bg-[#24242B] border border-white/5 flex items-center justify-between">
            <div>
              <span className="font-bold text-white block">Unit FL-04 (Toyota 8FBE15)</span>
              <span className="text-[#8E8E98] text-[11px]">Due Date: Oct 30, 2026</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30 font-semibold">
              Upcoming
            </span>
          </div>

          <p className="text-[#8E8E98]">Required pre-shift compliance items:</p>
          <div className="space-y-2">
            {[
              'Hydraulic lift pressure and cylinder seal test',
              'RFID transponder badge reader calibration',
              'Brake fluid and emergency stop cutoff validation',
              'Lithium-ion power pack charge cycle test',
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-gray-300">
                <CheckCircle2 className="w-4 h-4 text-[#D2F822] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 flex justify-end">
            <button
              onClick={() => setIsForkliftModalOpen(false)}
              className="px-4 py-2 rounded-full bg-[#D2F822] text-[#121215] font-bold hover:bg-[#C2E815] transition-colors"
            >
              Acknowledge Schedule
            </button>
          </div>
        </div>
      </Modal>

      {/* ── RESTOCK MODAL ── */}
      <Modal
        isOpen={isRestockModalOpen}
        onClose={() => setIsRestockModalOpen(false)}
        title="Replenishment Order Requisition"
      >
        <div className="space-y-3 text-xs">
          <p className="text-[#8E8E98]">
            21 items are currently below safety thresholds. Suggested auto-replenishment batch:
          </p>
          <div className="divide-y divide-white/5 border border-white/5 rounded-xl bg-[#24242B] p-2">
            {[
              { name: 'WS2812B RGB Pick-to-Light Strip', qty: '50 rolls', loc: 'C-04-02' },
              { name: 'PN532 RFID/NFC Transponder Unit', qty: '80 units', loc: 'B-04-09' },
              { name: 'Emergency Red Button Switch', qty: '30 units', loc: 'C1-538' },
            ].map((item, idx) => (
              <div key={idx} className="py-2 flex items-center justify-between px-2">
                <div>
                  <p className="font-semibold text-white">{item.name}</p>
                  <p className="text-[10px] text-[#8E8E98]">Location: {item.loc}</p>
                </div>
                <span className="font-mono text-[#D2F822] font-bold">{item.qty}</span>
              </div>
            ))}
          </div>
          <div className="pt-2 flex justify-between items-center">
            <Link
              to="/inventory"
              onClick={() => setIsRestockModalOpen(false)}
              className="text-xs text-[#D2F822] hover:underline font-semibold"
            >
              Open Full Inventory Table →
            </Link>
            <button
              onClick={() => setIsRestockModalOpen(false)}
              className="px-4 py-2 rounded-full bg-[#D2F822] text-[#121215] font-bold hover:bg-[#C2E815] transition-colors"
            >
              Generate Purchase Order
            </button>
          </div>
        </div>
      </Modal>

      {/* ── ORDER DETAILS MODAL (WHEN CLICKING ORDERS TABLE ROWS) ── */}
      {selectedOrderModal && (
        <Modal
          isOpen={!!selectedOrderModal}
          onClose={() => setSelectedOrderModal(null)}
          title={`Order #${selectedOrderModal.orderId}`}
        >
          <div className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-[#24242B]">
                <span className="text-[#8E8E98] block">Product</span>
                <span className="font-bold text-white text-sm">{selectedOrderModal.product}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#24242B]">
                <span className="text-[#8E8E98] block">Cost / Value</span>
                <span className="font-mono font-bold text-[#D2F822] text-sm">{selectedOrderModal.cost}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#24242B]">
                <span className="text-[#8E8E98] block">Assigned Warehouse Zone</span>
                <span className="font-mono font-bold text-white">Zone {selectedOrderModal.zone}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#24242B]">
                <span className="text-[#8E8E98] block">Status</span>
                <span className="font-semibold text-[#D2F822]">{selectedOrderModal.status}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <Link
                to="/picking"
                onClick={() => setSelectedOrderModal(null)}
                className="text-xs text-[#D2F822] hover:underline font-semibold"
              >
                Track in Pick-to-Light Terminal →
              </Link>
              <button
                onClick={() => setSelectedOrderModal(null)}
                className="px-4 py-2 rounded-full bg-[#D2F822] text-[#121215] font-bold hover:bg-[#C2E815] transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── PRODUCT DETAILS MODAL ── */}
      {selectedProductModal && (
        <Modal
          isOpen={!!selectedProductModal}
          onClose={() => setSelectedProductModal(null)}
          title={selectedProductModal.name}
        >
          <div className="space-y-4">
            <div className="h-44 rounded-xl bg-black/30 p-4 flex items-center justify-center border border-white/5">
              <img
                src={selectedProductModal.image}
                alt={selectedProductModal.name}
                className="max-h-full max-w-full object-contain filter drop-shadow-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-[#24242B]">
                <span className="text-[#8E8E98] block">SKU</span>
                <span className="font-mono font-bold text-white">{selectedProductModal.sku}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#24242B]">
                <span className="text-[#8E8E98] block">Location</span>
                <span className="font-mono font-bold text-[#D2F822]">{selectedProductModal.locationCode}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#24242B]">
                <span className="text-[#8E8E98] block">RFID Tag</span>
                <span className="font-mono text-white">{selectedProductModal.rfidTagId}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#24242B]">
                <span className="text-[#8E8E98] block">Stock Level</span>
                <span className="font-bold text-white">{selectedProductModal.stock} {selectedProductModal.unit}</span>
              </div>
            </div>
            <p className="text-xs text-[#8E8E98] leading-relaxed">
              {selectedProductModal.description}
            </p>
            <div className="pt-2 flex justify-between items-center">
              <Link
                to="/products"
                onClick={() => setSelectedProductModal(null)}
                className="text-xs text-[#D2F822] hover:underline font-semibold"
              >
                Edit in Product Catalog →
              </Link>
              <button
                onClick={() => setSelectedProductModal(null)}
                className="px-4 py-2 rounded-full bg-[#D2F822] text-[#121215] font-bold hover:bg-[#C2E815] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
