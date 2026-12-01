import { usersRepository } from '../users/users.repository.js';

let workersStore = [
  { id: '1', userId: '1', name: 'Admin AH', email: 'admin@ah.tn', role: 'admin', rfidTagId: 'NFC-ADMIN-01', zoneId: 'Zone Centrale', status: 'AVAILABLE', isPresent: 1 },
  { id: '2', userId: '2', name: 'Chef Magasin', email: 'chef@ah.tn', role: 'chef', rfidTagId: 'NFC-CHEF-02', zoneId: 'Magasin Central', status: 'AVAILABLE', isPresent: 1 },
  { id: '3', userId: '3', name: 'Worker Ahmed', email: 'worker1@ah.tn', role: 'worker', rfidTagId: 'A1:B2:C3:D4', zoneId: 'Zone Sortie A - Usine Nord', status: 'BUSY', isPresent: 0 },
  { id: '4', userId: '4', name: 'Worker Sami', email: 'worker2@ah.tn', role: 'worker', rfidTagId: 'E5:F6:07:18', zoneId: 'Zone Sortie B - Usine Sud', status: 'AVAILABLE', isPresent: 0 },
];

export const workersRepository = {
  findAll: async ({ page = 1, limit = 20, offset = 0, search = '', status }) => {
    let list = [...workersStore];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((w) => w.name.toLowerCase().includes(q) || w.rfidTagId?.toLowerCase().includes(q));
    }
    if (status) {
      list = list.filter((w) => w.status === status);
    }
    const count = list.length;
    const rows = list.slice(offset, offset + limit);
    return { rows, count };
  },

  findById: async (id) => {
    return workersStore.find((w) => String(w.id) === String(id)) || null;
  },

  findByUserId: async (userId) => {
    return workersStore.find((w) => String(w.userId) === String(userId)) || null;
  },

  findByRfidTag: async (rfidTagId) => {
    if (!rfidTagId) return null;
    return workersStore.find((w) => w.rfidTagId?.toLowerCase() === rfidTagId.toLowerCase()) || null;
  },

  create: async (data) => {
    const newId = String(workersStore.length + 1);
    const newWorker = {
      id: newId,
      userId: data.userId || newId,
      name: data.name || `Worker ${newId}`,
      email: data.email || `worker${newId}@ah.tn`,
      role: 'worker',
      rfidTagId: data.rfidTagId,
      zoneId: data.zoneId || 'Zone Sortie A',
      status: data.status || 'AVAILABLE',
      isPresent: 0,
    };
    workersStore.push(newWorker);
    return newWorker;
  },

  update: async (id, data) => {
    const worker = await workersRepository.findById(id);
    if (!worker) return null;
    Object.assign(worker, data);
    return worker;
  },

  updateStatus: async (id, status) => {
    return workersRepository.update(id, { status });
  },

  deleteById: async (id) => {
    workersStore = workersStore.filter((w) => String(w.id) !== String(id));
  },
};
