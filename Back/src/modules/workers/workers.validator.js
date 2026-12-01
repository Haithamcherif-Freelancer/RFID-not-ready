import { body, query, param } from 'express-validator';

/**
 * Validation rules for creating a new Worker.
 */
export const createWorkerRules = [
  body('userId')
    .isUUID(4)
    .withMessage('userId must be a valid UUID v4'),

  body('rfidTagId')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 50 })
    .withMessage('rfidTagId must be a string with max 50 characters'),

  body('zoneId')
    .optional()
    .isUUID(4)
    .withMessage('zoneId must be a valid UUID v4'),
];

/**
 * Validation rules for updating an existing Worker.
 */
export const updateWorkerRules = [
  param('id')
    .isUUID(4)
    .withMessage('Worker ID must be a valid UUID v4'),

  body('userId')
    .optional()
    .isUUID(4)
    .withMessage('userId must be a valid UUID v4'),

  body('rfidTagId')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 50 })
    .withMessage('rfidTagId must be a string with max 50 characters'),

  body('zoneId')
    .optional()
    .isUUID(4)
    .withMessage('zoneId must be a valid UUID v4'),
];

/**
 * Validation rules for listing Workers.
 */
export const listWorkersRules = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .toInt()
    .withMessage('page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .toInt()
    .withMessage('limit must be between 1 and 100'),

  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('search must be at most 100 characters'),

  query('status')
    .optional()
    .isIn(['AVAILABLE', 'BUSY', 'OFFLINE'])
    .withMessage('status must be one of AVAILABLE, BUSY, OFFLINE'),
];

/**
 * Validation rules for updating a Worker's status.
 */
export const updateStatusRules = [
  param('id')
    .isUUID(4)
    .withMessage('Worker ID must be a valid UUID v4'),

  body('status')
    .isIn(['AVAILABLE', 'BUSY', 'OFFLINE'])
    .withMessage('status must be one of AVAILABLE, BUSY, OFFLINE'),
];
