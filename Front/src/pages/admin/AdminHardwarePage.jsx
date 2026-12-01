import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { warehouseService } from '../../services/warehouseService';
import { useNotifications } from '../../context/NotificationContext';
import { Users2, Cpu, MapPin, Plus, Link2, Lightbulb } from 'lucide-react';

export default function AdminHardwarePage() {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [zones, setZones] = useState([]);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [nfcEditUser, setNfcEditUser] = useState(null);
  const [nfcInput, setNfcInput] = useState('');
  const [ledEditProduct, setLedEditProduct] = useState(null);
  const [ledInput, setLedInput] = useState('0');

  const [newUser, setNewUser] = useState({ name: '', email: '', password: '1234', role: 'worker', nfc_card_uid: '' });
  const [newZone, setNewZone] = useState({ name: '', nfc_tag_uid: '' });

  const { addToast } = useNotifications();

  const loadAll = async () => {
    const [u, p, z] = await Promise.all([
      warehouseService.getAllUsers(),
      warehouseService.getProducts(),
      warehouseService.getExitZones(),
    ]);
    setUsers(u || []);
    setProducts(p || []);
    setZones(z || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await warehouseService.createUser(newUser);
      addToast(`User ${newUser.name} created (${newUser.role})`, 'success');
      setIsUserModalOpen(false);
      setNewUser({ name: '', email: '', password: '1234', role: 'worker', nfc_card_uid: '' });
      loadAll();
    } catch {
      addToast('Failed to create user (check backend/DB connection)', 'error');
    }
  };

  const handleSaveNfc = async (e) => {
    e.preventDefault();
    if (!nfcEditUser) return;
    try {
      await warehouseService.updateUser(nfcEditUser.id, { nfc_card_uid: nfcInput.trim() || null });
      addToast(`NFC card linked to ${nfcEditUser.name}`, 'success');
      setNfcEditUser(null);
      loadAll();
    } catch {
      addToast('Failed to update NFC UID', 'error');
    }
  };

  const handleSaveLed = async (e) => {
    e.preventDefault();
    if (!ledEditProduct) return;
    try {
      await warehouseService.updateProductStock(ledEditProduct.id, { led_index: Number(ledInput) });
      addToast(`LED-${ledInput} assigned to ${ledEditProduct.name}`, 'success');
      setLedEditProduct(null);
      loadAll();
    } catch {
      addToast('Failed to update LED assignment', 'error');
    }
  };

  const handleCreateZone = async (e) => {
    e.preventDefault();
    try {
      await warehouseService.createExitZone(newZone);
      addToast(`Zone ${newZone.name} created`, 'success');
      setIsZoneModalOpen(false);
      setNewZone({ name: '', nfc_tag_uid: '' });
      loadAll();
    } catch {
      addToast('Failed to create exit zone', 'error');
    }
  };

  const userColumns = [
    {
      header: 'Account',
      key: 'name',
      render: (val, row) => (
        <div>
          <span className="font-semibold text-xs text-[#F4F4F6]">{val}</span>
          <p className="text-[11px] text-[#8E8E98] font-mono">{row.email}</p>
        </div>
      ),
    },
    {
      header: 'Role',
      key: 'role',
      render: (val) => (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#24242B] border border-white/[0.08] text-[#D2F822]">
          {val}
        </span>
      ),
    },
    {
      header: 'NFC Card UID',
      key: 'nfc_card_uid',
      render: (val, row) => (
        <span className="font-mono text-xs text-[#38BDF8]">
          {val || row.nfc_uid || 'Unlinked'}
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
            setNfcEditUser(row);
            setNfcInput(row.nfc_card_uid || row.nfc_uid || '');
          }}
          className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#24242B] border border-white/[0.08] text-[11px] font-semibold text-[#D2F822] hover:bg-[#D2F822] hover:text-[#121215] transition-colors"
        >
          <Link2 className="w-3 h-3" /> Link NFC
        </button>
      ),
    },
  ];

  const productColumns = [
    {
      header: 'Product',
      key: 'name',
      render: (val, row) => (
        <div>
          <span className="font-semibold text-xs text-[#F4F4F6]">{val}</span>
          <p className="text-[11px] text-[#8E8E98] font-mono">ID: {row.id}</p>
        </div>
      ),
    },
    {
      header: 'Assigned LED ID',
      key: 'led_index',
      render: (val, row) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#D2F822]/15 text-[#D2F822] border border-[#D2F822]/30">
          <Lightbulb className="w-3 h-3" /> LED-{val ?? row.ledIndex ?? 0}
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
            setLedEditProduct(row);
            setLedInput(String(row.led_index ?? row.ledIndex ?? 0));
          }}
          className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#24242B] border border-white/[0.08] text-[11px] font-semibold text-[#F4F4F6] hover:bg-[#D2F822] hover:text-[#121215] transition-colors"
        >
          <Cpu className="w-3 h-3" /> Assign LED
        </button>
      ),
    },
  ];

  const zoneColumns = [
    {
      header: 'Zone Name',
      key: 'name',
      render: (val, row) => (
        <span className="font-semibold text-xs text-[#F4F4F6]">{val || row.zone_name}</span>
      ),
    },
    {
      header: 'NFC Tag UID',
      key: 'nfc_tag_uid',
      render: (val, row) => (
        <span className="font-mono text-xs text-[#22C55E] bg-[#22C55E]/10 px-2.5 py-0.5 rounded-full border border-[#22C55E]/30">
          {val || row.nfc_uid}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts & Hardware Management"
        description="Manage user accounts, link NFC cards to workers, assign shelf LED IDs, and configure Zones de Sortie."
        breadcrumbs={[{ label: 'Admin' }, { label: 'Accounts & Hardware' }]}
        actions={
          activeTab === 'users' ? (
            <button
              onClick={() => setIsUserModalOpen(true)}
              className="flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#D2F822] text-[#121215] text-xs font-bold hover:bg-[#bce018]"
            >
              <Plus className="h-4 w-4" /> Add User
            </button>
          ) : activeTab === 'zones' ? (
            <button
              onClick={() => setIsZoneModalOpen(true)}
              className="flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#D2F822] text-[#121215] text-xs font-bold hover:bg-[#bce018]"
            >
              <Plus className="h-4 w-4" /> Add Exit Zone
            </button>
          ) : null
        }
      />

      <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3 text-xs">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold ${activeTab === 'users' ? 'bg-[#D2F822] text-[#121215]' : 'text-[#8E8E98] hover:text-[#F4F4F6]'}`}
        >
          <Users2 className="w-3.5 h-3.5" /> Users & NFC Cards ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('leds')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold ${activeTab === 'leds' ? 'bg-[#D2F822] text-[#121215]' : 'text-[#8E8E98] hover:text-[#F4F4F6]'}`}
        >
          <Lightbulb className="w-3.5 h-3.5" /> Product LED Mapping ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('zones')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold ${activeTab === 'zones' ? 'bg-[#D2F822] text-[#121215]' : 'text-[#8E8E98] hover:text-[#F4F4F6]'}`}
        >
          <MapPin className="w-3.5 h-3.5" /> Zones de Sortie ({zones.length})
        </button>
      </div>

      {activeTab === 'users' && <DataTable columns={userColumns} data={users} searchable searchPlaceholder="Search accounts..." />}
      {activeTab === 'leds' && <DataTable columns={productColumns} data={products} searchable searchPlaceholder="Search products..." />}
      {activeTab === 'zones' && <DataTable columns={zoneColumns} data={zones} searchable searchPlaceholder="Search exit zones..." />}

      {/* Create User Modal */}
      <Modal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} title="Create User Account">
        <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
          <input required placeholder="Full Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-[#F4F4F6]" />
          <input required type="email" placeholder="Email (e.g. worker3@ah.tn)" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-[#F4F4F6]" />
          <input required placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-[#F4F4F6]" />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-[#F4F4F6]">
            <option value="worker">Worker (Mobile Only)</option>
            <option value="chef">Chef (Web & Mobile)</option>
            <option value="admin">Admin (Web & Mobile)</option>
          </select>
          <input placeholder="NFC Card UID (optional, e.g. NFC-W-03)" value={newUser.nfc_card_uid} onChange={(e) => setNewUser({ ...newUser, nfc_card_uid: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-[#F4F4F6]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 rounded-full bg-[#24242B] text-[#8E8E98]">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-full bg-[#D2F822] text-[#121215] font-bold">Create</button>
          </div>
        </form>
      </Modal>

      {/* Link NFC Modal */}
      {nfcEditUser && (
        <Modal isOpen={Boolean(nfcEditUser)} onClose={() => setNfcEditUser(null)} title={`Link NFC Card: ${nfcEditUser.name}`}>
          <form onSubmit={handleSaveNfc} className="space-y-4 text-xs">
            <input placeholder="NFC UID (e.g. NFC-W-01)" value={nfcInput} onChange={(e) => setNfcInput(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-[#F4F4F6] font-mono" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNfcEditUser(null)} className="px-4 py-2 rounded-full bg-[#24242B] text-[#8E8E98]">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-full bg-[#D2F822] text-[#121215] font-bold">Save NFC</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assign LED Modal */}
      {ledEditProduct && (
        <Modal isOpen={Boolean(ledEditProduct)} onClose={() => setLedEditProduct(null)} title={`Assign Shelf LED: ${ledEditProduct.name}`}>
          <form onSubmit={handleSaveLed} className="space-y-4 text-xs">
            <input type="number" min="0" max="63" value={ledInput} onChange={(e) => setLedInput(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-[#F4F4F6] font-mono" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setLedEditProduct(null)} className="px-4 py-2 rounded-full bg-[#24242B] text-[#8E8E98]">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-full bg-[#D2F822] text-[#121215] font-bold">Save LED</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Create Zone Modal */}
      <Modal isOpen={isZoneModalOpen} onClose={() => setIsZoneModalOpen(false)} title="Create Zone de Sortie">
        <form onSubmit={handleCreateZone} className="space-y-3 text-xs">
          <input required placeholder="Zone Name (e.g. Zone Sortie C)" value={newZone.name} onChange={(e) => setNewZone({ ...newZone, name: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-[#F4F4F6]" />
          <input required placeholder="NFC Tag UID (e.g. TAG_ZONE_C)" value={newZone.nfc_tag_uid} onChange={(e) => setNewZone({ ...newZone, nfc_tag_uid: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-[#24242B] border border-white/[0.08] text-[#F4F4F6] font-mono" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsZoneModalOpen(false)} className="px-4 py-2 rounded-full bg-[#24242B] text-[#8E8E98]">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-full bg-[#D2F822] text-[#121215] font-bold">Create Zone</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
