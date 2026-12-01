import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { warehouseService } from '../../services/warehouseService';
import { useNotifications } from '../../context/NotificationContext';
import { Plus, ShoppingBag, Eye, CheckCircle2, Clock, Play } from 'lucide-react';

const ORDER_COLORS = [
  { name: 'Red', hex: '#EF4444' },
  { name: 'Green', hex: '#22C55E' },
  { name: 'Blue', hex: '#38BDF8' },
  { name: 'Yellow', hex: '#EAB308' },
  { name: 'Purple', hex: '#A855F7' },
  { name: 'White', hex: '#F4F4F6' },
];

export default function ChefOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [zones, setZones] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Form state
  const [factoryName, setFactoryName] = useState('Usine Nord');
  const [selectedZoneId, setSelectedZoneId] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [selectedColor, setSelectedColor] = useState(ORDER_COLORS[0]);
  const [orderLines, setOrderLines] = useState([{ productId: '', quantity: 1 }]);

  const { addToast } = useNotifications();

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordList, prodList, zoneList, workerList] = await Promise.all([
        warehouseService.getOrders(),
        warehouseService.getProducts(),
        warehouseService.getExitZones(),
        warehouseService.getWorkers(),
      ]);
      setOrders(ordList || []);
      setProducts(prodList || []);
      setZones(zoneList || []);
      setWorkers(workerList || []);
      if (zoneList?.length) setSelectedZoneId(String(zoneList[0].id));
      if (workerList?.length) setSelectedWorkerId(String(workerList[0].id));
      if (prodList?.length) setOrderLines([{ productId: String(prodList[0].id), quantity: 1 }]);
    } catch {
      addToast('Error loading orders data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddLine = () => {
    if (products.length) {
      setOrderLines([...orderLines, { productId: String(products[0].id), quantity: 1 }]);
    }
  };

  const handleRemoveLine = (idx) => {
    setOrderLines(orderLines.filter((_, i) => i !== idx));
  };

  const handleLineChange = (idx, field, val) => {
    const updated = [...orderLines];
    updated[idx][field] = val;
    setOrderLines(updated);
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!orderLines.length || !orderLines.some((l) => l.productId)) {
      addToast('Please select at least one product', 'warning');
      return;
    }

    const zoneObj = zones.find((z) => String(z.id) === String(selectedZoneId));
    const workerObj = workers.find((w) => String(w.id) === String(selectedWorkerId));

    const payload = {
      factory_name: factoryName,
      zone_sortie_id: Number(selectedZoneId) || 1,
      zone_name: zoneObj?.zone_name || zoneObj?.name || 'Zone Sortie A',
      worker_id: selectedWorkerId ? Number(selectedWorkerId) : null,
      worker_name: workerObj?.name || 'Unassigned',
      led_color: selectedColor.name,
      color: selectedColor.hex,
      color_name: selectedColor.name,
      lines: orderLines.map((l) => ({
        productId: Number(l.productId),
        quantity: Number(l.quantity) || 1,
      })),
    };

    try {
      await warehouseService.createOrder(payload);
      addToast(`Order created successfully with LED color ${selectedColor.name}!`, 'success');
      setIsCreateModalOpen(false);
      loadData();
    } catch {
      addToast('Failed to create order', 'error');
    }
  };

  // Filter orders by etat tab: ALL | 0 (en attente) | 1 (en cours) | 2 (prêt)
  const filteredOrders = orders.filter((o) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === '0') return o.status === 'PENDING' || o.status === 0 || o.etat === 0;
    if (activeTab === '1') return o.status === 'IN_PICKING' || o.status === 1 || o.etat === 1;
    if (activeTab === '2') return o.status === 'COMPLETED' || o.status === 2 || o.etat === 2;
    return true;
  });

  const getEtatValue = (status) => {
    if (status === 'COMPLETED' || status === 2) return 2;
    if (status === 'IN_PICKING' || status === 1) return 1;
    return 0;
  };

  const columns = [
    {
      header: 'Order Ref',
      key: 'id',
      render: (val) => (
        <span className="font-mono font-bold text-sm text-[#F4F4F6]">
          {typeof val === 'number' ? `ORD-${val}` : val}
        </span>
      ),
    },
    {
      header: 'Destination & Zone',
      key: 'factory_name',
      render: (_, row) => (
        <div>
          <span className="font-semibold text-[#F4F4F6] text-xs">
            {row.factory_name || row.customer || 'Usine Nord'}
          </span>
          <p className="text-[11px] text-[#8E8E98] font-mono">
            {row.zone_name || row.exitZoneName || `Zone Sortie #${row.zone_sortie_id || 1}`}
          </p>
        </div>
      ),
    },
    {
      header: 'Assigned Worker',
      key: 'worker_id',
      render: (_, row) => {
        const w = workers.find((item) => String(item.id) === String(row.worker_id));
        return (
          <span className="text-xs font-mono font-medium text-[#F4F4F6]">
            {w ? w.name : row.worker_name || (row.worker_id ? `Worker #${row.worker_id}` : '—')}
          </span>
        );
      },
    },
    {
      header: 'LED Color',
      key: 'led_color',
      render: (val, row) => {
        const colorHex = row.color || (val?.toLowerCase() === 'blue' ? '#38BDF8' : val?.toLowerCase() === 'red' ? '#EF4444' : val?.toLowerCase() === 'yellow' ? '#EAB308' : val?.toLowerCase() === 'purple' ? '#A855F7' : '#22C55E');
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#24242B] border border-white/[0.08] text-[#F4F4F6]">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: colorHex }} />
            {row.color_name || val || 'Green'}
          </span>
        );
      },
    },
    {
      header: 'Status (Etat)',
      key: 'status',
      render: (val) => {
        const etat = getEtatValue(val);
        return <StatusBadge status={String(etat)} />;
      },
    },
    {
      header: 'Actions',
      key: 'actions',
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => setSelectedOrder(row)}
          className="p-1.5 rounded-lg bg-[#24242B] hover:bg-[#D2F822] hover:text-[#121215] text-[#8E8E98] transition-colors"
          title="View Order Details"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chef Order Management"
        description="Create factory orders, assign workers and Pick-to-Light colors, and track state transitions."
        breadcrumbs={[{ label: 'Chef' }, { label: 'Orders' }]}
        actions={
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#D2F822] text-[#121215] text-xs font-bold hover:bg-[#bce018] shadow-lg shadow-[#D2F822]/20 transition-all"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" /> Create Order
          </button>
        }
      />

      {/* State Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3 text-xs">
        <button
          onClick={() => setActiveTab('ALL')}
          className={`px-3 py-1.5 rounded-full font-medium transition-colors ${activeTab === 'ALL' ? 'bg-[#D2F822] text-[#121215] font-bold' : 'text-[#8E8E98] hover:text-[#F4F4F6]'}`}
        >
          All Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('0')}
          className={`px-3 py-1.5 rounded-full font-medium transition-colors ${activeTab === '0' ? 'bg-[#F59E0B] text-[#121215] font-bold' : 'text-[#8E8E98] hover:text-[#F4F4F6]'}`}
        >
          0: En Attente
        </button>
        <button
          onClick={() => setActiveTab('1')}
          className={`px-3 py-1.5 rounded-full font-medium transition-colors ${activeTab === '1' ? 'bg-[#D2F822] text-[#121215] font-bold' : 'text-[#8E8E98] hover:text-[#F4F4F6]'}`}
        >
          1: En Cours
        </button>
        <button
          onClick={() => setActiveTab('2')}
          className={`px-3 py-1.5 rounded-full font-medium transition-colors ${activeTab === '2' ? 'bg-[#22C55E] text-[#121215] font-bold' : 'text-[#8E8E98] hover:text-[#F4F4F6]'}`}
        >
          2: Prêt
        </button>
      </div>

      {/* Orders Table */}
      <DataTable
        columns={columns}
        data={filteredOrders}
        searchable
        searchPlaceholder="Filter by order ref or destination..."
      />

      {/* Create Order Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Factory Order"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">Factory Destination Name</label>
            <input
              type="text"
              required
              value={factoryName}
              onChange={(e) => setFactoryName(e.target.value)}
              placeholder="e.g. Usine Nord - Ligne A"
              className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-sm text-[#F4F4F6] focus:outline-none focus:border-[#D2F822]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">Zone de Sortie</label>
              <select
                value={selectedZoneId}
                onChange={(e) => setSelectedZoneId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-xs text-[#F4F4F6] focus:outline-none focus:border-[#D2F822]"
              >
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.zone_name || z.name} (NFC: {z.nfc_tag_uid || z.nfc_uid})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">Assign Worker</label>
              <select
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-xs text-[#F4F4F6] focus:outline-none focus:border-[#D2F822]"
              >
                <option value="">Unassigned</option>
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} {w.isPresent ? '🟢 Present' : '⚪ Offline'} ({w.active_orders_count || 0} active)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Color Selection */}
          <div>
            <label className="block text-[#8E8E98] font-medium mb-2">Pick-to-Light Shelf LED Color</label>
            <div className="flex items-center gap-2">
              {ORDER_COLORS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${selectedColor.name === c.name ? 'border-white text-white shadow-md' : 'border-white/[0.08] text-[#8E8E98] hover:text-[#F4F4F6]'}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Product Items */}
          <div className="border-t border-white/[0.08] pt-3">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[#8E8E98] font-medium">Order Items & Quantities</label>
              <button
                type="button"
                onClick={handleAddLine}
                className="text-[#D2F822] hover:underline text-[11px] font-semibold"
              >
                + Add Item
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {orderLines.map((line, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={line.productId}
                    onChange={(e) => handleLineChange(idx, 'productId', e.target.value)}
                    className="flex-1 h-9 px-2.5 rounded-xl bg-[#24242B] border border-white/[0.08] text-xs text-[#F4F4F6]"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (LED {p.led_index ?? p.led_id ?? '—'}, Avail: {p.stock_disponible ?? p.stockDisponible ?? p.stock ?? 0})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={line.quantity}
                    onChange={(e) => handleLineChange(idx, 'quantity', e.target.value)}
                    className="w-20 h-9 px-2 text-center rounded-xl bg-[#24242B] border border-white/[0.08] text-xs text-[#F4F4F6]"
                  />
                  {orderLines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveLine(idx)}
                      className="p-1.5 text-red-400 hover:text-red-300"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-full bg-[#24242B] text-[#8E8E98] hover:text-[#F4F4F6] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#D2F822] text-[#121215] text-xs font-bold hover:bg-[#bce018]"
            >
              Confirm & Dispatch
            </button>
          </div>
        </form>
      </Modal>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <Modal
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          title={`Order #${selectedOrder.id}`}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div>
                <p className="text-[#8E8E98]">Destination</p>
                <p className="font-bold text-sm text-[#F4F4F6]">{selectedOrder.factory_name || selectedOrder.customer}</p>
              </div>
              <StatusBadge status={String(getEtatValue(selectedOrder.status))} />
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[#24242B] p-3 rounded-xl">
              <div>
                <span className="text-[#8E8E98]">Target Zone:</span>
                <p className="font-semibold text-[#F4F4F6] mt-0.5">{selectedOrder.zone_name || selectedOrder.exitZoneName || 'Zone Sortie A'}</p>
              </div>
              <div>
                <span className="text-[#8E8E98]">LED Shelf Color:</span>
                <p className="font-semibold text-[#F4F4F6] mt-0.5">{selectedOrder.color_name || selectedOrder.led_color || 'Green'}</p>
              </div>
            </div>

            {selectedOrder.lines && selectedOrder.lines.length > 0 && (
              <div>
                <p className="text-[#8E8E98] font-semibold mb-2">Order Line Items:</p>
                <div className="space-y-1.5">
                  {selectedOrder.lines.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-[#24242B]/60">
                      <div>
                        <p className="font-medium text-[#F4F4F6]">{item.productName || item.name || `Product #${item.product_id || item.productId}`}</p>
                        <p className="text-[10px] text-[#8E8E98]">LED Bay Index: {item.led_index ?? '—'}</p>
                      </div>
                      <span className="font-mono font-bold text-[#D2F822]">{item.quantity || item.qty_required} pcs</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
