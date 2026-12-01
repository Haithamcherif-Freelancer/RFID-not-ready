import { successResponse, paginatedResponse } from '../../utils/response.js';
import { logger } from '../../utils/logger.js';
import { usersService } from './users.service.js';

/**
 * List all users with pagination and optional filters.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const list = async (req, res, next) => {
  try {
    const result = await usersService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

/**
 * Get a single user by their UUID.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const getById = async (req, res, next) => {
  try {
    const user = await usersService.getById(req.params.id, req.user);
    return successResponse(res, user);
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new user account.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const create = async (req, res, next) => {
  try {
    const user = await usersService.create(req.body, req.user);
    logger.info({ userId: user.id }, 'New user created');
    return successResponse(res, user, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Update an existing user's profile fields.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const update = async (req, res, next) => {
  try {
    const user = await usersService.update(req.params.id, req.body, req.user);
    return successResponse(res, user);
  } catch (err) {
    next(err);
  }
};

/**
 * Soft-delete a user by UUID.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const remove = async (req, res, next) => {
  try {
    await usersService.remove(req.params.id, req.user);
    return successResponse(res, { message: 'Deleted successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * Activate or deactivate a user account.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const updateStatus = async (req, res, next) => {
  try {
    const user = await usersService.updateStatus(req.params.id, req.body.isActive, req.user);
    return successResponse(res, user);
  } catch (err) {
    next(err);
  }
};

/**
 * Reset the password of a user by UUID.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const resetPassword = async (req, res, next) => {
  try {
    const result = await usersService.resetPassword(req.params.id, req.body.newPassword, req.user);
    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
};
