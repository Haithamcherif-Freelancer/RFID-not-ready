import { successResponse, paginatedResponse } from '../../utils/response.js';
import { workersService } from './workers.service.js';

/**
 * GET /workers
 * List all workers with pagination and optional filters.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const list = async (req, res, next) => {
  try {
    const result = await workersService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /workers/:id
 * Retrieve a single worker by ID.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const getById = async (req, res, next) => {
  try {
    const worker = await workersService.getById(req.params.id, req.user);
    return successResponse(res, worker);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /workers
 * Create a new worker profile.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const create = async (req, res, next) => {
  try {
    const worker = await workersService.create(req.body, req.user);
    return successResponse(res, worker, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /workers/:id
 * Update a worker's profile fields.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const update = async (req, res, next) => {
  try {
    const worker = await workersService.update(req.params.id, req.body, req.user);
    return successResponse(res, worker);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /workers/:id
 * Soft-delete a worker.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const remove = async (req, res, next) => {
  try {
    await workersService.remove(req.params.id, req.user);
    return successResponse(res, { message: 'Worker deleted successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /workers/:id/status
 * Update a worker's operational status (AVAILABLE | BUSY | OFFLINE).
 * Triggered by RFID scan events or manual overrides.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const updateStatus = async (req, res, next) => {
  try {
    const worker = await workersService.updateStatus(
      req.params.id,
      req.body.status,
      req.user,
    );
    return successResponse(res, worker);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /workers/:id/picking-history
 * Get paginated picking sessions for a specific worker.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const getPickingHistory = async (req, res, next) => {
  try {
    const result = await workersService.getPickingHistory(
      req.params.id,
      req.query,
      req.user,
    );
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};
