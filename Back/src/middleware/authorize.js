import { AuthorizationError } from '../utils/errors.js';

/**
 * Authorization middleware factory.
 * Must be used AFTER authenticate middleware.
 *
 * @param {string[]} allowedRoles - e.g. ['ADMIN', 'MANAGER']
 * @returns {import('express').RequestHandler}
 *
 * @example
 * router.delete('/:id', authenticate, authorize(['ADMIN']), controller.remove);
 */
export const authorize = (allowedRoles = []) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AuthorizationError('Authentication required before authorization check.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AuthorizationError(
          `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}.`
        )
      );
    }

    next();
  };
};
