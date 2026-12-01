import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Modal } from '../../components/common/Modal';
import { Layers, Plus, ArrowRight } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { Link } from 'react-router-dom';

const INITIAL_CATEGORIES = [
  { id: 'cat-01', name: 'Motors & Actuators', skusCount: 1, totalStock: 30, description: 'Micro servomoteurs SG90, vérins, et moteurs pas à pas pour aiguillage.' },
  { id: 'cat-02', name: 'Sensors, Controls & Safety', skusCount: 5, totalStock: 95, description: 'Capteurs de température, relais 5V, boutons d\'urgence et détecteurs SFR.' },
  { id: 'cat-03', name: 'Lighting & Indicators', skusCount: 2, totalStock: 40, description: 'Voyants LED vert haute visibilité et modules optiques pour Pick-to-Light.' },
  { id: 'cat-04', name: 'Power & Protection', skusCount: 2, totalStock: 40, description: 'Fusibles industriels DC 10x38 et sectionneurs porte-fusible RT 18-38X.' },
  { id: 'cat-05', name: 'Storage, Bins & 3D Printed', skusCount: 6, totalStock: 110, description: 'Bacs plastiques type 1/2/3, structures imprimées 3D Industry 4.0 et accessoires.' },
];

export function CategoriesPage() {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const { addToast } = useNotifications();

  const handleCreate = (e) => {
    e.preventDefault();
    const newCat = {
      id: `cat-${Date.now()}`,
      name: newCategoryName,
      description: newCategoryDesc,
      skusCount: 0,
      totalStock: 0,
    };
    setCategories((prev) => [...prev, newCat]);
    addToast(`Category '${newCategoryName}' created`, 'success');
    setIsModalOpen(false);
    setNewCategoryName('');
    setNewCategoryDesc('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Category Architecture"
        description="Logical classification for items matching `products` database catalog and physical Pick-to-Light bays."
        breadcrumbs={[{ label: 'Categories' }]}
        actions={
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 h-9 px-4 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] text-xs font-bold transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-white/[0.07] bg-[#1B1B20] p-5 shadow-sm hover:border-[#D2F822]/40 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-[#24242B] text-[#D2F822] border border-white/[0.08] flex items-center justify-center">
                  <Layers className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs text-[#8E8E98] font-bold">
                  {cat.skusCount} SKUs
                </span>
              </div>

              <h3 className="text-base font-bold text-[#F4F4F6] font-sans group-hover:text-[#D2F822] transition-colors">
                {cat.name}
              </h3>
              <p className="mt-1.5 text-xs text-[#8E8E98] leading-relaxed">
                {cat.description}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
              <span className="text-[#8E8E98] font-mono">{cat.totalStock.toLocaleString()} total units</span>
              <Link to="/products" className="inline-flex items-center gap-1 font-semibold text-[#D2F822] hover:underline">
                Explore items <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Category"
        description="Define a new operational classification for inventory cataloging."
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">Category Title</label>
            <input
              type="text"
              required
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="e.g. Pneumatics & Fluid Handling"
              className="w-full h-10 px-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60"
            />
          </div>

          <div>
            <label className="block text-[#8E8E98] font-medium mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={newCategoryDesc}
              onChange={(e) => setNewCategoryDesc(e.target.value)}
              placeholder="Operational description of items grouped in this category..."
              className="w-full p-3.5 rounded-xl bg-[#18181D] border border-white/[0.08] text-[#F4F4F6] text-sm focus:outline-none focus:border-[#D2F822]/60"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-white/[0.08] text-[#8E8E98] hover:text-[#F4F4F6] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-bold transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
            >
              Create Category
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
