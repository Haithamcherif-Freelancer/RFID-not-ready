/**
 * ============================================================
 *  CATEGORIES REPOSITORY — AH WAREHOUSE SQL DATA STORE
 * ============================================================
 */

let categoriesStore = [
  { id: 'cat-01', name: 'Motors & Actuators', description: 'Micro servomoteurs SG90, vérins et actionneurs' },
  { id: 'cat-02', name: 'Sensors, Controls & Safety', description: 'Capteurs température, relais 5V, boutons d\'urgence et détecteurs SFR' },
  { id: 'cat-03', name: 'Lighting & Indicators', description: 'Voyants LED vert et modules optiques Pick-to-Light' },
  { id: 'cat-04', name: 'Power & Protection', description: 'Fusibles DC 10x38 et sectionneurs RT 18-38X' },
  { id: 'cat-05', name: 'Storage, Bins & 3D Printed', description: 'Bacs plastiques type 1/2/3 et pièces 3D Industry 4.0' },
];

export const categoriesRepository = {
  findAll: async ({ page = 1, limit = 20, offset = 0, search = '' }) => {
    let list = [...categoriesStore];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q));
    }
    const count = list.length;
    const rows = list.slice(offset, offset + limit);
    return { rows, count };
  },

  findById: async (id) => {
    return categoriesStore.find((c) => c.id === id) || null;
  },

  findByName: async (name) => {
    return categoriesStore.find((c) => c.name.toLowerCase() === name.toLowerCase()) || null;
  },

  hasProducts: async (id) => {
    return true;
  },

  create: async (data) => {
    const newCat = {
      id: `cat-${Date.now()}`,
      name: data.name,
      description: data.description || '',
    };
    categoriesStore.push(newCat);
    return newCat;
  },

  update: async (id, data) => {
    const cat = await categoriesRepository.findById(id);
    if (!cat) return null;
    Object.assign(cat, data);
    return cat;
  },

  deleteById: async (id) => {
    categoriesStore = categoriesStore.filter((c) => c.id !== id);
  },
};
