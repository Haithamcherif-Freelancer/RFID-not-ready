import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Modal } from '../../components/common/Modal';
import { MOCK_ORDERS } from '../../data/mockData';
import { formatCurrency, formatDate } from '../../utils/format';
import { useNotifications } from '../../context/NotificationContext';
import { Eye, Play, XCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function OrdersPage() {
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [activeTab, setActiveTab] = useState('ALL');
  const { addToast } = useNotifications();
  const navigate = useNavigate();

  const filteredOrders = activeTab === 'ALL'
    ? orders
    : orders.filter((o) => o.status === activeTab);

  const handleStartPicking = (order) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: 'IN_PICKING', progress: 30 } : o))
    );
    addToast(`Pick-to-Light session initiated for order ${order.id}. Redirecting to floor terminal...`, 'success');
    setSelectedOrder(null);
    navigate('/picking');
  };

  const handleCancelOrder = (order) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: 'CANCELLED' } : o))
    );
    addToast(`Order ${order.id} cancelled. Reserved stock released back to inventory.`, 'warning');
    setSelectedOrder(null);
  };

  const columns = [
    {
      header: 'Order Reference',
      key: 'id',
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-sm text-[#F4F4F6]">{val}</span>
          <p className="text-xs text-[#8E8E98] font-sans">{row.customer}</p>
        </div>
      ),
    },
    {
      header: 'Destination & Zone',
      key: 'exitZoneName',
      render: (val, row) => (
        <div>
          <span className="text-xs font-semibold text-[#F4F4F6]">{row.factoryName || 'Usine Nord'}</span>
          <p className="text-[11px] text-[#8E8E98] font-mono">{row.exitZoneName || 'Zone Sortie A'}</p>
        </div>
      ),
    },
    {
      header: 'LED Color',
      key: 'ledColor',
      render: (val) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#24242B] border border-white/[0.08] text-[#D2F822]">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: val?.toLowerCase() === 'blue' ? '#38BDF8' : val?.toLowerCase() === 'red' ? '#EF4444' : val?.toLowerCase() === 'yellow' ? '#F59E0B' : '#D2F822' }}
          />
          {val || 'GREEN'}
        </span>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      render: (val) => <StatusBadge status={val} size="sm" />,
    },
    {
      header: 'Value & Items',
      key: 'totalAmount',
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-sm text-[#F4F4F6]">{formatCurrency(val)}</span>
          <p className="text-xs text-[#8E8E98]">{row.itemsCount} lines</p>
        </div>
      ),
    },
    {
      header: 'Fulfillment Progress',
      key: 'progress',
      render: (val) => (
        <div className="w-28">
          <ProgressBar value={val} color={val === 100 ? 'lime' : 'cyan'} size="sm" />
        </div>
      ),
    },
    {
      header: 'Assigned Picker',
      key: 'assignedWorker',
      render: (val) => (
        <span className="text-xs font-medium text-[#8E8E98]">
          {val || <span className="italic text-[#5A5A65]">Unassigned</span>}
        </span>
      ),
    },
    {
      header: 'Actions',
      key: 'actions',
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => setSelectedOrder(row)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#24242B] hover:bg-[#2C2C34] border border-white/[0.08] text-xs font-semibold text-[#D2F822] transition-colors"
        >
          <Eye className="h-3.5 w-3.5" /> Details
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders & Outbound Dispatch"
        description="Pick-to-Light order tracking, factory line destination assignment, and RFID staging."
        breadcrumbs={[{ label: 'Orders' }]}
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {['ALL', 'IN_PICKING', 'PICKED', 'PACKED', 'SHIPPED', 'CONFIRMED', 'PENDING'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-full font-semibold tracking-wide transition-all ${
              activeTab === tab
                ? 'bg-[#D2F822] text-[#121215] font-bold shadow-[0_0_20px_rgba(210,248,34,0.2)]'
                : 'bg-[#1B1B20] text-[#8E8E98] border border-white/[0.07] hover:text-[#F4F4F6]'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={filteredOrders}
        searchPlaceholder="Search order ID, destination, or assigned worker..."
        searchKeys={['id', 'customer', 'factoryName', 'assignedWorker', 'status']}
      />

      {/* Order Details Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.id}`}
        description={`Destination: ${selectedOrder?.factoryName || selectedOrder?.customer} · Exit Zone: ${selectedOrder?.exitZoneName || 'Zone Sortie A'}`}
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[#24242B] border border-white/[0.06]">
            <div>
              <span className="text-[#8E8E98] block">Status:</span>
              <span className="font-mono font-bold text-[#D2F822]">{selectedOrder?.status}</span>
            </div>
            <div>
              <span className="text-[#8E8E98] block">LED Channel:</span>
              <span className="font-mono font-bold text-[#F4F4F6]">{selectedOrder?.ledColor || 'GREEN'}</span>
            </div>
            <div>
              <span className="text-[#8E8E98] block">Assigned Picker:</span>
              <span className="font-bold text-[#F4F4F6]">{selectedOrder?.assignedWorker || 'None'}</span>
            </div>
            <div>
              <span className="text-[#8E8E98] block">Exit Zone:</span>
              <span className="font-mono font-bold text-[#38BDF8]">{selectedOrder?.exitZoneName || 'Zone Sortie A'}</span>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#F4F4F6] mb-2">Order Line Items</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {selectedOrder?.lines?.map((line) => (
                <div
                  key={line.id}
                  className="p-3 rounded-xl bg-[#24242B] border border-white/[0.05] flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-[#F4F4F6]">{line.product}</p>
                    <p className="text-[#8E8E98] font-mono text-[11px]">{line.sku} · Location: {line.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-sm text-[#F4F4F6]">{line.picked} / {line.qty} pcs</span>
                    <span className="block text-[10px] text-[#D2F822] font-mono font-semibold">{line.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
            {selectedOrder?.status !== 'CANCELLED' && selectedOrder?.status !== 'SHIPPED' ? (
              <button
                onClick={() => handleCancelOrder(selectedOrder)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 font-semibold"
              >
                <XCircle className="h-3.5 w-3.5" /> Cancel Order
              </button>
            ) : <div />}

            <div className="flex gap-2">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-full bg-[#24242B] hover:bg-[#2C2C34] text-[#F4F4F6] font-semibold border border-white/[0.08]"
              >
                Close
              </button>
              {selectedOrder?.status !== 'SHIPPED' && selectedOrder?.status !== 'CANCELLED' && (
                <button
                  onClick={() => handleStartPicking(selectedOrder)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-bold shadow-[0_0_20px_rgba(210,248,34,0.2)]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" /> Open Pick Screen
                </button>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
