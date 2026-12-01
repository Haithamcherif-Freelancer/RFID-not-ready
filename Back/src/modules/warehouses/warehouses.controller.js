import { warehousesService } from './warehouses.service.js';
import { successResponse, paginatedResponse } from '../../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const result = await warehousesService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    const warehouse = await warehousesService.getById(req.params.id, req.user);
    return successResponse(res, warehouse);
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const warehouse = await warehousesService.create(req.body, req.user);
    return successResponse(res, warehouse, 201);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const warehouse = await warehousesService.update(req.params.id, req.body, req.user);
    return successResponse(res, warehouse);
  } catch (err) {
    next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    await warehousesService.remove(req.params.id, req.user);
    return successResponse(res, { message: 'Warehouse deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const getZones = async (req, res, next) => {
  try {
    const result = await warehousesService.getZones(req.params.id, req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

export const createZone = async (req, res, next) => {
  try {
    const zone = await warehousesService.createZone(req.params.id, req.body, req.user);
    return successResponse(res, zone, 201);
  } catch (err) {
    next(err);
  }
};

export const getLocations = async (req, res, next) => {
  try {
    const result = await warehousesService.getLocations(req.params.id, req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

export const createLocation = async (req, res, next) => {
  try {
    const location = await warehousesService.createLocation(req.body, req.user);
    return successResponse(res, location, 201);
  } catch (err) {
    next(err);
  }
};
