import { inventoryService } from './inventory.service.js';
import { successResponse, paginatedResponse } from '../../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const result = await inventoryService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    const item = await inventoryService.getById(req.params.id, req.user);
    return successResponse(res, item);
  } catch (err) {
    next(err);
  }
};

export const adjustStock = async (req, res, next) => {
  try {
    const updated = await inventoryService.adjustStock(req.params.id, req.body, req.user);
    return successResponse(res, updated);
  } catch (err) {
    next(err);
  }
};

export const getLowStock = async (req, res, next) => {
  try {
    const items = await inventoryService.getLowStock(req.user);
    return successResponse(res, items);
  } catch (err) {
    next(err);
  }
};

export const getMovements = async (req, res, next) => {
  try {
    const result = await inventoryService.getMovements(req.params.id, req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};
