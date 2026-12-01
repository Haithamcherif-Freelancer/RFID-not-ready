import { body, query, param } from 'express-validator';

export const listInventoryRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim().isLength({ max: 100 }),
  query('warehouseId').optional().isUUID(4),
  query('productId').optional().isUUID(4),
  query('locationId').optional().isUUID(4),
  query('lowStock').optional().isBoolean(),
];

export const adjustStockRules = [
  param('id').isUUID(4).withMessage('Invalid inventory item ID'),
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt().withMessage('Quantity must be an integer (positive to add, negative to remove)')
    .toInt(),
  body('reason')
    .trim()
    .notEmpty().withMessage('Reason is required for manual stock adjustment')
    .isLength({ max: 200 }),
];
