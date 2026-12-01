import { body, query, param } from 'express-validator';

export const createWarehouseRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Warehouse name is required')
    .isLength({ max: 100 }).withMessage('Name must not exceed 100 characters'),
  body('address')
    .trim()
    .notEmpty().withMessage('Address is required')
    .isLength({ max: 250 }),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }),
];

export const updateWarehouseRules = [
  param('id').isUUID(4).withMessage('Invalid warehouse ID'),
  body('name').optional().trim().isLength({ max: 100 }),
  body('address').optional().trim().isLength({ max: 250 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('isActive').optional().isBoolean(),
];

export const listWarehousesRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim().isLength({ max: 100 }),
  query('isActive').optional().isBoolean(),
];

export const createZoneRules = [
  param('id').isUUID(4).withMessage('Invalid warehouse ID'),
  body('name')
    .trim()
    .notEmpty().withMessage('Zone name is required')
    .isLength({ max: 100 }),
  body('code')
    .trim()
    .notEmpty().withMessage('Zone code is required')
    .isLength({ max: 20 }),
  body('description').optional().trim().isLength({ max: 250 }),
];

export const createLocationRules = [
  body('zoneId').isUUID(4).withMessage('zoneId must be a valid UUID v4'),
  body('code')
    .trim()
    .notEmpty().withMessage('Location code is required (e.g. A-01-03)')
    .isLength({ max: 30 }),
  body('description').optional().trim().isLength({ max: 250 }),
];
