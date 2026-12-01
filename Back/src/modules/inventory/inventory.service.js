import { inventoryRepository } from './inventory.repository.js';
import { stockMovementsRepository } from '../stock-movements/stockMovements.repository.js';
import { NotFoundError, ValidationError } from '../../utils/errors.js';
import { buildPagination, buildMeta } from '../../utils/pagination.js';
import { logger } from '../../utils/logger.js';

export const inventoryService = {
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, search = '', warehouseId, productId, locationId, lowStock } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await inventoryRepository.findAll({
      ...pagination,
      search,
      warehouseId,
      productId,
      locationId,
      lowStock: lowStock !== undefined ? lowStock === 'true' || lowStock === true : undefined,
    });
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },

  getById: async (id, currentUser) => {
    const item = await inventoryRepository.findById(id);
    if (!item) {
      throw new NotFoundError('Inventory item not found');
    }
    return item;
  },

  adjustStock: async (id, { quantity, reason }, currentUser) => {
    const item = await inventoryRepository.findById(id);
    if (!item) {
      throw new NotFoundError('Inventory item not found');
    }

    if (item.quantity + quantity < 0) {
      throw new ValidationError('Adjustment would result in negative stock quantity', [
        { field: 'quantity', message: `Current available quantity is ${item.quantity}` },
      ]);
    }

    const updated = await inventoryRepository.adjustQuantity(id, quantity);

    try {
      await stockMovementsRepository.create({
        productId: item.productId,
        locationId: item.locationId,
        type: quantity > 0 ? 'IN' : 'OUT',
        quantity: Math.abs(quantity),
        referenceId: id,
        referenceType: 'ADJUSTMENT',
        notes: reason,
        createdById: currentUser.sub,
      });
    } catch (err) {
      logger.warn('Failed to record stock movement audit for adjustment', err);
    }

    return updated;
  },

  getLowStock: async (currentUser) => {
    return inventoryRepository.findLowStock(10);
  },

  getMovements: async (id, query, currentUser) => {
    const item = await inventoryRepository.findById(id);
    if (!item) {
      throw new NotFoundError('Inventory item not found');
    }
    const { page = 1, limit = 20 } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await inventoryRepository.findMovements(id, pagination);
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },
};
