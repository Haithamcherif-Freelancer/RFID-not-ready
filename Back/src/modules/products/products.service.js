import { productsRepository } from './products.repository.js';
import { NotFoundError, ConflictError, ValidationError } from '../../utils/errors.js';
import { buildPagination, buildMeta } from '../../utils/pagination.js';

export const productsService = {
  /**
   * List products with pagination and filters
   */
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, search = '', categoryId, isActive } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await productsRepository.findAll({
      ...pagination,
      search,
      categoryId,
      isActive: isActive !== undefined ? isActive === 'true' || isActive === true : undefined,
    });
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },

  /**
   * Get product by ID
   */
  getById: async (id, currentUser) => {
    const product = await productsRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }
    return product;
  },

  /**
   * Create a new product
   */
  create: async (data, currentUser) => {
    const existingSku = await productsRepository.findBySku(data.sku);
    if (existingSku) {
      throw new ConflictError(`Product with SKU '${data.sku}' already exists`);
    }

    if (data.rfidTagId) {
      const existingRfid = await productsRepository.findByRfidTag(data.rfidTagId);
      if (existingRfid) {
        throw new ConflictError(`Product with RFID Tag '${data.rfidTagId}' already exists`);
      }
    }

    return productsRepository.create({
      ...data,
      createdById: currentUser.sub,
    });
  },

  /**
   * Update an existing product
   */
  update: async (id, data, currentUser) => {
    const product = await productsRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    return productsRepository.update(id, data);
  },

  /**
   * Delete product (soft-delete, blocked if product has active inventory)
   */
  remove: async (id, currentUser) => {
    const product = await productsRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    const hasStock = await productsRepository.hasInventoryRecords(id);
    if (hasStock) {
      throw new ConflictError('Cannot delete product with existing stock/inventory records');
    }

    await productsRepository.softDelete(id);
  },

  /**
   * Assign or update RFID tag ID for a product
   */
  assignRfidTag: async (id, rfidTagId, currentUser) => {
    const product = await productsRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    const existingRfid = await productsRepository.findByRfidTag(rfidTagId);
    if (existingRfid && existingRfid.id !== id) {
      throw new ConflictError(`RFID Tag '${rfidTagId}' is already assigned to product '${existingRfid.name}' (${existingRfid.sku})`);
    }

    return productsRepository.updateRfidTag(id, rfidTagId);
  },
};
