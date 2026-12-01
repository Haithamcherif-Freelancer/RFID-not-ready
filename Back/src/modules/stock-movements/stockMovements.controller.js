import { stockMovementsService } from './stockMovements.service.js';
import { successResponse, paginatedResponse } from '../../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const result = await stockMovementsService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    const movement = await stockMovementsService.getById(req.params.id, req.user);
    return successResponse(res, movement);
  } catch (err) {
    next(err);
  }
};
