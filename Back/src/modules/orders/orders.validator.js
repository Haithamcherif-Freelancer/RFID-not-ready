import { body, query, param } from 'express-validator';

export const createOrderRules = [
  // reference is optional — chef UI auto-generates it; backend falls back to ORD-{id}
  body('reference')
    .optional()
    .trim()
    .isLength({ max: 50 }),
  body('factory_name').optional().trim().isLength({ max: 100 }),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }),
  body('lines')
    .isArray({ min: 1 }).withMessage('Order must contain at least one line item'),
  // productId can be an integer (from DB) or a UUID — accept any non-empty value
  body('lines.*.productId')
    .notEmpty().withMessage('productId is required'),
  body('lines.*.quantity')
    .isInt({ min: 1 }).withMessage('quantity must be a positive integer')
    .toInt(),
];

export const updateOrderRules = [
  // Order IDs are integers, not UUIDs
  param('id').notEmpty().withMessage('Invalid order ID'),
  body('reference').optional().trim().isLength({ max: 50 }),
  body('notes').optional().trim().isLength({ max: 500 }),
  body('lines').optional().isArray({ min: 1 }),
  body('lines.*.productId').optional().notEmpty(),
  body('lines.*.quantity').optional().isInt({ min: 1 }).toInt(),
];

export const updateStatusRules = [
  // Order IDs are integers, not UUIDs
  param('id').notEmpty().withMessage('Invalid order ID'),
  body('status')
    .isIn(['PENDING', 'CONFIRMED', 'IN_PICKING', 'COMPLETED', 'CANCELLED'])
    .withMessage('Status must be PENDING, CONFIRMED, IN_PICKING, COMPLETED, or CANCELLED'),
];

export const listOrdersRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim().isLength({ max: 100 }),
  query('status')
    .optional()
    .isIn(['PENDING', 'CONFIRMED', 'IN_PICKING', 'COMPLETED', 'CANCELLED']),
];
