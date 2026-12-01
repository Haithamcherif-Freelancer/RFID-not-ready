import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { warehouseService } from '../../services/warehouseService';
import { useNotifications } from '../../context/NotificationContext';
import { Boxes, PlusCircle, AlertTriangle, RefreshCw } from 'lucide-react';

export default function ChefStockPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [restockAmount, setRestockAmount] = useState(10);
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const { addToast } = useNotifications();

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await warehouseService.getProducts();
      setProducts(data || []);
    } catch {
      addToast('Error loading stock levels', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct || restockAmount <= 0) return;

    try {
      await warehouseService.restockProduct(selectedProduct.id, Number(restockAmount));
      addToast(`Added ${restockAmount} units to ${selectedProduct.name}`, 'success');
      setIsRestockOpen(false);
      setRestockAmount(10);
      loadProducts();
    } catch {
      addToast('Failed to update stock', 'error');
    }
  };

  const columns = [
    {
      header: 'Product',
      key: 'name',
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#24242B] border border-white/[0.06] flex items-center justify-center shrink-0">
            <Boxes className="w-4 h-4 text-[#D2F822]" />
          </div>
          <div>
            <span className="font-semibold text-xs text-[#F4F4F6]">{val}</span>
            <p className="text-[11px] text-[#8E8E98] font-mono">
              ID: {row.id} · LED #{row.led_index ?? row.led_id ?? '0'}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Physical Stock',
      key: 'stock_physique',
      render: (val, row) => (
        <span className="font-mono font-bold text-xs text-[#F4F4F6]">
          {val ?? row.stockPhysique ?? row.stock ?? 0} pcs
        </span>
      ),
    },
    {
      header: 'Available Stock',
      key: 'stock_disponible',
      render: (val, row) => {
        const available = val ?? row.stockDisponible ?? row.stock ?? 0;
        const minThresh = row.min_threshold ?? row.minThreshold ?? 5;
        const isLow = available <= minThresh;
        return (
          <div className="flex items-center gap-2">
            <span className={`font-mono font-bold text-xs ${isLow ? 'text-amber-400' : 'text-[#D2F822]'}`}>
              {available} pcs
            </span>
            {isLow && (
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                <AlertTriangle className="w-3 h-3" /> Low
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Min Threshold',
      key: 'min_threshold',
      render: (val, row) => (
        <span className="font-mono text-xs text-[#8E8E98]">
          {val ?? row.minThreshold ?? 5} pcs
        </span>
      ),
    },
    {
      header: 'Actions',
      key: 'actions',
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => {
            setSelectedProduct(row);
            setIsRestockOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#24242B] border border-white/[0.08] text-xs font-semibold text-[#D2F822] hover:bg-[#D2F822] hover:text-[#121215] transition-all"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Restock
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock & Physical Inventory Management"
        description="Monitor physical and available quantities, minimum thresholds, and execute replenishments."
        breadcrumbs={[{ label: 'Chef' }, { label: 'Stock' }]}
        actions={
          <button
            onClick={loadProducts}
            className="flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#24242B] border border-white/[0.08] text-xs font-semibold text-[#8E8E98] hover:text-[#F4F4F6] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Stock
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={products}
        searchable
        searchPlaceholder="Search product by name or LED index..."
      />

      {/* Restock Modal */}
      {selectedProduct && (
        <Modal
          isOpen={isRestockOpen}
          onClose={() => setIsRestockOpen(false)}
          title={`Restock: ${selectedProduct.name}`}
        >
          <form onSubmit={handleRestockSubmit} className="space-y-4 text-xs">
            <div className="p-3 rounded-xl bg-[#24242B] grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#8E8E98]">Current Physical:</span>
                <p className="font-bold text-sm text-[#F4F4F6] mt-0.5">
                  {selectedProduct.stock_physique ?? selectedProduct.stockPhysique ?? 0} units
                </p>
              </div>
              <div>
                <span className="text-[#8E8E98]">Current Available:</span>
                <p className="font-bold text-sm text-[#D2F822] mt-0.5">
                  {selectedProduct.stock_disponible ?? selectedProduct.stockDisponible ?? 0} units
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[#8E8E98] font-medium mb-1.5">Units to Add</label>
              <input
                type="number"
                min="1"
                required
                value={restockAmount}
                onChange={(e) => setRestockAmount(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-sm text-[#F4F4F6] focus:outline-none focus:border-[#D2F822]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => setIsRestockOpen(false)}
                className="px-4 py-2 rounded-full bg-[#24242B] text-[#8E8E98] hover:text-[#F4F4F6] font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#D2F822] text-[#121215] font-bold text-xs hover:bg-[#bce018]"
              >
                Confirm Restock
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
