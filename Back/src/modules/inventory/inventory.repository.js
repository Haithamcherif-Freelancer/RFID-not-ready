import { productsRepository } from '../products/products.repository.js';

export const inventoryRepository = {
  findAll: async ({ page = 1, limit = 20, offset = 0, search = '', lowStock = false }) => {
    const { rows: prods } = await productsRepository.findAll({ page: 1, limit: 100, search });
    let list = prods.map((p) => ({
      id: `inv-${p.id}`,
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      quantity: p.stock_physique,
      stockPhysique: p.stock_physique,
      stockDisponible: p.stock_disponible,
      minThreshold: p.min_threshold,
      locationCode: p.locationCode,
      ledIndex: p.led_index,
      lowStockThreshold: p.min_threshold,
      warehouseId: 'WH-AH-01',
      isLowStock: p.stock_disponible <= p.min_threshold,
    }));
    if (lowStock) {
      list = list.filter((i) => i.isLowStock);
    }
    const count = list.length;
    const rows = list.slice(offset, offset + limit);
    return { rows, count };
  },

  findById: async (id) => {
    const { rows } = await inventoryRepository.findAll({ page: 1, limit: 100 });
    return rows.find((r) => r.id === id || String(r.productId) === String(id)) || null;
  },

  findByProductAndLocation: async (productId, locationId) => {
    const { rows } = await inventoryRepository.findAll({ page: 1, limit: 100 });
    return rows.find((r) => String(r.productId) === String(productId)) || null;
  },

  findLowStock: async (threshold = 5) => {
    const { rows } = await inventoryRepository.findAll({ page: 1, limit: 100, lowStock: true });
    return rows;
  },

  countLowStock: async () => {
    const low = await inventoryRepository.findLowStock();
    return low.length;
  },

  create: async (data) => {
    return { id: `inv-${Date.now()}`, ...data };
  },

  updateQuantity: async (id, delta) => {
    const item = await inventoryRepository.findById(id);
    if (!item) return null;
    const prod = await productsRepository.findById(item.productId);
    if (prod) {
      prod.stock_physique += delta;
      prod.stock_disponible += delta;
    }
    item.quantity += delta;
    return item;
  },

  setQuantity: async (id, quantity) => {
    const item = await inventoryRepository.findById(id);
    if (!item) return null;
    const prod = await productsRepository.findById(item.productId);
    if (prod) {
      prod.stock_physique = quantity;
      prod.stock_disponible = quantity;
    }
    item.quantity = quantity;
    return item;
  },
};
