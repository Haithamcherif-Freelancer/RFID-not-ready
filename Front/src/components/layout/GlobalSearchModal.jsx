import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Package, ShoppingBag, Users2, Warehouse, ArrowRight } from 'lucide-react';
import { Modal } from '../common/Modal';
import { MOCK_PRODUCTS, MOCK_ORDERS, MOCK_WORKERS, MOCK_WAREHOUSES } from '../../data/mockData';

export function GlobalSearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(false); // toggle
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const q = query.toLowerCase().trim();

  const matchingProducts = q
    ? MOCK_PRODUCTS.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.rfidTagId.toLowerCase().includes(q)).slice(0, 3)
    : [];

  const matchingOrders = q
    ? MOCK_ORDERS.filter((o) => o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q)).slice(0, 3)
    : [];

  const matchingWorkers = q
    ? MOCK_WORKERS.filter((w) => w.name.toLowerCase().includes(q) || w.rfidBadgeId.toLowerCase().includes(q)).slice(0, 3)
    : [];

  const handleSelect = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Global Search & Navigation" maxWidth="max-w-xl">
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E98]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products by SKU, RFID UID, orders, workers..."
            className="w-full h-11 pl-10 pr-4 rounded-full bg-[#24242B] border border-white/[0.08] text-xs text-[#F4F4F6] placeholder-[#8E8E98] focus:outline-none focus:border-[#D2F822]/50 transition-colors"
          />
        </div>

        {query ? (
          <div className="max-h-80 overflow-y-auto space-y-3 pr-1 text-xs">
            {/* Products */}
            {matchingProducts.length > 0 && (
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#8E8E98] px-1">
                  Products ({matchingProducts.length})
                </span>
                <div className="mt-1 space-y-1">
                  {matchingProducts.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleSelect('/products')}
                      className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-[#25252C] text-left transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Package className="h-4 w-4 text-[#D2F822]" />
                        <div>
                          <p className="font-semibold text-[#F4F4F6]">{p.name}</p>
                          <p className="text-[10px] text-[#8E8E98] font-mono">
                            SKU: {p.sku} · RFID: {p.rfidTagId} · Location: {p.locationCode}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8E8E98] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Orders */}
            {matchingOrders.length > 0 && (
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#8E8E98] px-1">
                  Orders ({matchingOrders.length})
                </span>
                <div className="mt-1 space-y-1">
                  {matchingOrders.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => handleSelect('/orders')}
                      className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-[#25252C] text-left transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <ShoppingBag className="h-4 w-4 text-[#38BDF8]" />
                        <div>
                          <p className="font-semibold text-[#F4F4F6]">{o.id} — {o.customer}</p>
                          <p className="text-[10px] text-[#8E8E98] font-mono">
                            Status: {o.status} · Priority: {o.priority}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8E8E98] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Workers */}
            {matchingWorkers.length > 0 && (
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#8E8E98] px-1">
                  Workers ({matchingWorkers.length})
                </span>
                <div className="mt-1 space-y-1">
                  {matchingWorkers.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => handleSelect('/workers')}
                      className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-[#25252C] text-left transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Users2 className="h-4 w-4 text-[#22C55E]" />
                        <div>
                          <p className="font-semibold text-[#F4F4F6]">{w.name} ({w.role})</p>
                          <p className="text-[10px] text-[#8E8E98] font-mono">
                            Badge: {w.rfidBadgeId} · Zone: {w.activeZone}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8E8E98] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {matchingProducts.length === 0 && matchingOrders.length === 0 && matchingWorkers.length === 0 && (
              <p className="py-6 text-center text-[#8E8E98]">
                No warehouse entities matching "{query}"
              </p>
            )}
          </div>
        ) : (
          <div className="py-4 text-center text-xs text-[#8E8E98]">
            <p className="font-medium text-[#F4F4F6] mb-1">Quick Search:</p>
            <p className="font-mono text-[11px]">Try searching "Button", "LED", "19872647", or "Aria"</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
