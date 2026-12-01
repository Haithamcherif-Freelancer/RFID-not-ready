import { productsService } from './products.service.js';
import { successResponse, paginatedResponse } from '../../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const result = await productsService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    const product = await productsService.getById(req.params.id, req.user);
    return successResponse(res, product);
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const product = await productsService.create(req.body, req.user);
    return successResponse(res, product, 201);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const product = await productsService.update(req.params.id, req.body, req.user);
    return successResponse(res, product);
  } catch (err) {
    next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    await productsService.remove(req.params.id, req.user);
    return successResponse(res, { message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const assignRfidTag = async (req, res, next) => {
  try {
    const updated = await productsService.assignRfidTag(req.params.id, req.body.rfidTagId, req.user);
    return successResponse(res, updated);
  } catch (err) {
    next(err);
  }
};
