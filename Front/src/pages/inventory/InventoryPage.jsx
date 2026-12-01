import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { MOCK_PRODUCTS } from '../../data/mockData';
import { formatCurrency } from '../../utils/format';
import { useNotifications } from '../../context/NotificationContext';
import { SlidersHorizontal, ArrowUpDown, Box } from 'lucide-react';

export function InventoryPage() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [selectedItem, setSelectedItem] = useState(null);
  const [adjustQuantity, setAdjustQuantity] = useState(0);
  const [adjustReason, setAdjustReason] = useState('');
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);
  const { addToast } = useNotifications();

  const displayedProducts = filterLowStockOnly
    ? products.filter((p) => p.status === 'LOW_STOCK' || p.status === 'OUT_OF_STOCK')
    : products;

  const handleSaveAdjustment = (e) => {
    e.preventDefault();
    if (!selectedItem) return;

    const newStock = Math.max(0, selectedItem.stock + parseInt(adjustQuantity, 10));
    const newStatus = newStock === 0 ? 'OUT_OF_STOCK' : newStock <= selectedItem.lowStockThreshold ? 'LOW_STOCK' : 'IN_STOCK';

    setProducts((prev) =>
      prev.map((p) => (p.id === selectedItem.id ? { ...p, stock: newStock, stockPhysique: newStock, stockDisponible: newStock, status: newStatus } : p))
    );

    addToast(
      `Inventory adjusted for ${selectedItem.name}: ${adjustQuantity > 0 ? '+' : ''}${adjustQuantity} units. New balance: ${newStock}`,
      'success'
    );
    setSelectedItem(null);
    setAdjustQuantity(0);
    setAdjustReason('');
  };

  const columns = [
    {
      header: 'Product Item',
      key: 'name',
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#24242B] border border-white/[0.06] p-1.5 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
            {row.image ? (
              <img
                src={row.image}
                alt={val}
                className="max-h-full max-w-full object-contain"
                loading="lazy"
              />
            ) : (
              <Box className="w-6 h-6 text-[#D2F822]" />
            )}
          </div>
          <div>
            <p className="font-bold text-[#F4F4F6]">{val}</p>
            <p className="text-xs text-[#8E8E98] font-mono">{row.sku}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Category',
      key: 'category',
      render: (val) => <span className="text-xs text-[#8E8E98] font-medium">{val}</span>,
    },
    {
      header: 'Pick Bay (LED Index)',
      key: 'locationCode',
      render: (val, row) => (
        <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[#24242B] border border-white/[0.08] text-[#D2F822] font-bold">
          {val} (LED #{row.ledIndex})
        </span>
      ),
    },
    {
      header: 'Physical vs Available',
      key: 'stock',
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-sm text-[#F4F4F6]">{val}</span>{' '}
          <span className="text-xs text-[#8E8E98]">pcs (avail: {row.stockDisponible || val})</span>
          <div className="text-[10px] text-[#8E8E98]">Threshold: {row.minThreshold || 5}</div>
        </div>
      ),
    },
    {
      header: 'Health Status',
      key: 'status',
      render: (val) => <StatusBadge status={val} size="sm" />,
    },
    {
      header: 'Actions',
      key: 'actions',
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => {
            setSelectedItem(row);
            setAdjustQuantity(0);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#24242B] hover:bg-[#2C2C34] text-xs font-semibold text-[#D2F822] border border-white/[0.08] transition-colors"
        >
          <ArrowUpDown className="h-3.5 w-3.5" /> Adjust
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Inventory Levels"
        description="Physical vs available balances tracked in MariaDB `products` (`stock_physique`, `stock_disponible`)."
        breadcrumbs={[{ label: 'Inventory' }]}
        actions={
          <button
            onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
            className={`flex items-center gap-2 h-9 px-4 rounded-full text-xs font-semibold border transition-all ${filterLowStockOnly
              ? 'bg-[#D2F822] text-[#121215] border-[#D2F822] font-bold shadow-[0_0_20px_rgba(210,248,34,0.2)]'
              : 'bg-[#1B1B20] text-[#8E8E98] border-white/[0.08] hover:text-[#F4F4F6]'
              }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {filterLowStockOnly ? 'Show All Products' : 'Filter Low Stock'}
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={displayedProducts}
        searchPlaceholder="Filter items by product name, SKU, or bay..."
        searchKeys={['name', 'sku', 'locationCode', 'category']}
      />

      {/* Adjust Inventory Modal */}
      <Modal
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={`Adjust Stock — ${selectedItem?.name}`}
        description={`Current physical balance: ${selectedItem?.stock} pcs at ${selectedItem?.locationCode}.`}
      >
        <form onSubmit={handleSaveAdjustment} className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#24242B] border border-white/[0.06] flex items-center justify-between">
            <div>
              <p className="font-bold text-sm text-[#F4F4F6]">{selectedItem?.name}</p>
              <p className="text-[#8E8E98] font-mono text-xs">{selectedItem?.sku}</p>
            </div>
            <span className="font-mono text-xl font-black text-[#D2F822]">{selectedItem?.stock} units</span>
          </div>

          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">
              Quantity Delta (Positive to add, Negative to deduct)
            </label>
            <input
              type="number"
              required
              value={adjustQuantity}
              onChange={(e) => setAdjustQuantity(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
            />
          </div>

          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">Reason for Adjustment</label>
            <select
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              required
              className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60"
            >
              <option value="">Select reason...</option>
              <option value="RESTOCK">Inbound Factory Restock</option>
              <option value="SCRAP">Damaged / Scrap write-off</option>
              <option value="CYCLE_COUNT">Physical Cycle Count Correction</option>
              <option value="RETURN">Customer / Factory Return</option>
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="px-4 py-2 rounded-xl border border-white/[0.08] text-[#8E8E98] hover:text-[#F4F4F6] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-bold transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
            >
              Confirm Adjustment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
