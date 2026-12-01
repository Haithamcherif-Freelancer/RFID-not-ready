import { validationResult } from 'express-validator';
import { ValidationError } from '../utils/errors.js';

/**
 * Validation runner middleware.
 * Runs express-validator rules and throws a ValidationError if any fail.
 *
 * @param {import('express-validator').ValidationChain[]} rules
 * @returns {import('express').RequestHandler[]}
 *
 * @example
 * router.post('/', authenticate, validate(createUserRules), controller.create);
 */
export const validate = (rules) => {
  return [
    ...rules,
    (req, _res, next) => {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        const details = errors.array().map((err) => ({
          field: err.path || err.param || 'unknown',
          message: err.msg,
        }));

        return next(new ValidationError('Input validation failed', details));
      }

      next();
    },
  ];
};
