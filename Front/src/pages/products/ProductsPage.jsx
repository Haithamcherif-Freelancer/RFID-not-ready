import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { MOCK_PRODUCTS } from '../../data/mockData';
import { formatCurrency } from '../../utils/format';
import { useNotifications } from '../../context/NotificationContext';
import { Plus, Radio, Edit3, Trash2, Tag, Box } from 'lucide-react';

export function ProductsPage() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [selectedProductForRfid, setSelectedProductForRfid] = useState(null);
  const [newRfidTag, setNewRfidTag] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { addToast } = useNotifications();

  const handleAssignRfid = (e) => {
    e.preventDefault();
    if (!selectedProductForRfid) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === selectedProductForRfid.id ? { ...p, rfidTagId: newRfidTag } : p))
    );

    addToast(`RFID Tag UID '${newRfidTag}' assigned to ${selectedProductForRfid.name}`, 'success');
    setSelectedProductForRfid(null);
    setNewRfidTag('');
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
      header: 'Unit Price',
      key: 'price',
      render: (val) => (
        <span className="font-mono font-bold text-sm text-[#F4F4F6]">
          {formatCurrency(val)}
        </span>
      ),
    },
    {
      header: 'Pick-to-Light Bay & LED',
      key: 'locationCode',
      render: (val, row) => (
        <div>
          <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#24242B] border border-white/[0.08] text-[#D2F822] font-bold">
            {val}
          </span>
          <span className="block text-[10px] text-[#8E8E98] font-mono mt-0.5">LED Index: #{row.ledIndex}</span>
        </div>
      ),
    },
    {
      header: 'RFID Tag UID',
      key: 'rfidTagId',
      render: (val, row) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#24242B] border border-white/[0.08] text-[#38BDF8]">
            {val || 'No Tag'}
          </span>
          <button
            onClick={() => {
              setSelectedProductForRfid(row);
              setNewRfidTag(row.rfidTagId || 'E2:80:11:42:09:XX');
            }}
            title="Update RFID UID"
            className="p-1 rounded-full text-[#8E8E98] hover:text-[#D2F822] hover:bg-[#24242B] transition-colors"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
    {
      header: 'Stock Status',
      key: 'status',
      render: (val) => <StatusBadge status={val} size="sm" />,
    },
    {
      header: 'Actions',
      key: 'actions',
      sortable: false,
      render: (_, row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              setSelectedProductForRfid(row);
              setNewRfidTag(row.rfidTagId || '');
            }}
            className="p-1.5 rounded-lg text-[#8E8E98] hover:text-[#D2F822] hover:bg-[#24242B] transition-colors"
            title="Assign RFID"
          >
            <Tag className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              if (window.confirm(`Delete product ${row.name}?`)) {
                setProducts((prev) => prev.filter((p) => p.id !== row.id));
                addToast(`Product ${row.name} removed`, 'info');
              }
            }}
            className="p-1.5 rounded-lg text-[#8E8E98] hover:text-rose-400 hover:bg-[#24242B] transition-colors"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Catalog & RFID Index"
        description="Catalog of items in MariaDB `products` with Pick-to-Light LED addressing (0-15) and RFID transponder tags."
        breadcrumbs={[{ label: 'Products' }]}
        actions={
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 h-9 px-4 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] text-xs font-bold transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={products}
        searchPlaceholder="Search product by name, SKU, or RFID tag..."
        searchKeys={['name', 'sku', 'rfidTagId', 'category', 'locationCode']}
      />

      {/* Assign RFID Modal */}
      <Modal
        isOpen={!!selectedProductForRfid}
        onClose={() => setSelectedProductForRfid(null)}
        title="Assign RFID Transponder Tag"
        description={`Associate an EPC Gen2 RFID tag UID with ${selectedProductForRfid?.name}.`}
      >
        <form onSubmit={handleAssignRfid} className="space-y-4 text-xs">
          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">Product</label>
            <div className="p-3 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-semibold">
              {selectedProductForRfid?.name} ({selectedProductForRfid?.sku})
            </div>
          </div>

          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">
              RFID Tag UID (Hex format: XX:XX:XX:XX:XX:XX)
            </label>
            <input
              type="text"
              required
              value={newRfidTag}
              onChange={(e) => setNewRfidTag(e.target.value)}
              placeholder="e.g. E2:80:11:42:01:A9"
              className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() => setSelectedProductForRfid(null)}
              className="px-4 py-2 rounded-xl border border-white/[0.08] text-[#8E8E98] hover:text-[#F4F4F6] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-bold transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
            >
              Save Tag Association
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Product Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Product"
        description="Insert a new SKU into MariaDB `products` catalog."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setIsAddModalOpen(false);
            addToast('Product successfully created and assigned to shelf location', 'success');
          }}
          className="space-y-4 text-xs"
        >
          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">Product Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Moteur Pas à Pas Nema 17"
              className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">SKU</label>
              <input
                type="text"
                required
                placeholder="MOT-NEM-017"
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
            </div>
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">LED Index (0-15)</label>
              <input
                type="number"
                min="0"
                max="15"
                required
                placeholder="0"
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">Initial Stock</label>
              <input
                type="number"
                required
                placeholder="20"
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
            </div>
            <div>
              <label className="block text-[#8E8E98] font-medium mb-1">Min Threshold</label>
              <input
                type="number"
                required
                placeholder="5"
                className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] font-mono text-sm focus:outline-none focus:border-[#D2F822]/60"
              />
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
              Create Product
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
