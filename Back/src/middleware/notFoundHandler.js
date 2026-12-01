import { NotFoundError } from '../utils/errors.js';

/**
 * 404 Not Found handler.
 * Catches all requests to routes that don't exist.
 * Must be registered AFTER all route modules and BEFORE errorHandler.
 */
export const notFoundHandler = (req, _res, next) => {
  next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
};
