import { successResponse, paginatedResponse } from '../../utils/response.js';
import { logger } from '../../utils/logger.js';
import { categoriesService } from './categories.service.js';

/**
 * List all categories (paginated).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const list = async (req, res, next) => {
  try {
    const result = await categoriesService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

/**
 * Get a single category by ID.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const getById = async (req, res, next) => {
  try {
    const category = await categoriesService.getById(req.params.id, req.user);
    return successResponse(res, category);
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new category.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const create = async (req, res, next) => {
  try {
    const category = await categoriesService.create(req.body, req.user);
    logger.info({ categoryId: category.id }, 'Category created');
    return successResponse(res, category, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Update an existing category by ID.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const update = async (req, res, next) => {
  try {
    const category = await categoriesService.update(req.params.id, req.body, req.user);
    return successResponse(res, category);
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a category by ID.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const remove = async (req, res, next) => {
  try {
    await categoriesService.remove(req.params.id, req.user);
    return successResponse(res, { message: 'Deleted successfully' });
  } catch (err) {
    next(err);
  }
};
