let movementsStore = [
  { id: 'mov-1001', productId: 1, productName: 'Capteur Temperature', sku: 'SEN-TEMP-001', type: 'PICKING', quantity: -2, locationCode: 'BAY-01 (LED 0)', reference: 'ORD-19872647', timestamp: '2026-11-18T14:14:22Z', user: 'Worker Ahmed' },
  { id: 'mov-1002', productId: 4, productName: 'Decor Plastic', sku: 'DEC-PLS-004', type: 'PICKING', quantity: -1, locationCode: 'BAY-01 (LED 3)', reference: 'ORD-2026-0005', timestamp: '2026-11-18T14:12:15Z', user: 'Worker Ahmed' },
  { id: 'mov-1003', productId: 12, productName: 'Red Button', sku: 'BTN-RED-012', type: 'OUT', quantity: -2, locationCode: 'BAY-02 (LED 11)', reference: 'ORD-32785688', timestamp: '2026-11-18T08:30:00Z', user: 'Worker Sami' },
  { id: 'mov-1004', productId: 7, productName: 'Industry 4.0 3D Printed', sku: 'I40-3DP-007', type: 'IN', quantity: 10, locationCode: 'BAY-01 (LED 6)', reference: 'RESTOCK-LOT-42', timestamp: '2026-11-18T09:15:00Z', user: 'Chef Magasin' },
];

export const stockMovementsRepository = {
  findAll: async ({ page = 1, limit = 20, offset = 0, type, productId }) => {
    let list = [...movementsStore];
    if (type) list = list.filter((m) => m.type === type);
    if (productId) list = list.filter((m) => String(m.productId) === String(productId));
    const count = list.length;
    const rows = list.slice(offset, offset + limit);
    return { rows, count };
  },

  findById: async (id) => {
    return movementsStore.find((m) => m.id === id) || null;
  },

  create: async (data) => {
    const newMov = {
      id: `mov-${Date.now()}`,
      ...data,
      timestamp: new Date().toISOString(),
    };
    movementsStore.unshift(newMov);
    return newMov;
  },
};
