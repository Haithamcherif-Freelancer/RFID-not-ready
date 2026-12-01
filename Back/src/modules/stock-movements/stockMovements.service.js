import { stockMovementsRepository } from './stockMovements.repository.js';
import { NotFoundError } from '../../utils/errors.js';
import { buildPagination, buildMeta } from '../../utils/pagination.js';

export const stockMovementsService = {
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, productId, locationId, type, startDate, endDate } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await stockMovementsRepository.findAll({
      ...pagination,
      productId,
      locationId,
      type,
      startDate,
      endDate,
    });
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },

  getById: async (id, currentUser) => {
    const movement = await stockMovementsRepository.findById(id);
    if (!movement) {
      throw new NotFoundError('Stock movement not found');
    }
    return movement;
  },
};
