import { ordersService } from './orders.service.js';
import { successResponse, paginatedResponse } from '../../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const result = await ordersService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    const order = await ordersService.getById(req.params.id, req.user);
    return successResponse(res, order);
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const order = await ordersService.create(req.body, req.user);
    return successResponse(res, order, 201);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const order = await ordersService.update(req.params.id, req.body, req.user);
    return successResponse(res, order);
  } catch (err) {
    next(err);
  }
};

export const cancel = async (req, res, next) => {
  try {
    const order = await ordersService.cancel(req.params.id, req.user);
    return successResponse(res, order);
  } catch (err) {
    next(err);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const order = await ordersService.updateStatus(req.params.id, req.body.status, req.user);
    return successResponse(res, order);
  } catch (err) {
    next(err);
  }
};

export const validateStock = async (req, res, next) => {
  try {
    const result = await ordersService.validateStock(req.params.id, req.user);
    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
};

export const reserveStock = async (req, res, next) => {
  try {
    const order = await ordersService.reserveStock(req.params.id, req.user);
    return successResponse(res, order);
  } catch (err) {
    next(err);
  }
};

export const startPicking = async (req, res, next) => {
  try {
    const result = await ordersService.startPicking(req.params.id, req.user);
    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
};

// ── Worker endpoints ──────────────────────────────────────────────────────────

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await ordersService.getMyOrders(req.user.sub);
    return successResponse(res, orders);
  } catch (err) { next(err); }
};

export const workerStartOrder = async (req, res, next) => {
  try {
    const order = await ordersService.workerStartOrder(req.params.id, req.user);
    return successResponse(res, order);
  } catch (err) { next(err); }
};

export const markItemDone = async (req, res, next) => {
  try {
    const order = await ordersService.markItemDone(req.params.id, req.params.lineId, req.user);
    return successResponse(res, order);
  } catch (err) { next(err); }
};

export const workerCompleteOrder = async (req, res, next) => {
  try {
    const order = await ordersService.workerCompleteOrder(req.params.id, req.body.zone_nfc_uid, req.user);
    return successResponse(res, order);
  } catch (err) { next(err); }
};
