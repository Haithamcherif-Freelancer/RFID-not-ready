import { body, query, param } from 'express-validator';

export const createProductRules = [
  body('sku')
    .trim()
    .notEmpty().withMessage('SKU is required')
    .matches(/^[A-Z0-9-]{3,30}$/).withMessage('SKU must be 3-30 characters alphanumeric and dashes only'),
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 150 }).withMessage('Name must not exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description must not exceed 500 characters'),
  body('unit')
    .trim()
    .notEmpty().withMessage('Unit is required (e.g., pcs, box, kg)')
    .isLength({ max: 20 }),
  body('categoryId')
    .isUUID(4).withMessage('categoryId must be a valid UUID v4'),
  body('lowStockThreshold')
    .optional()
    .isInt({ min: 0 }).withMessage('lowStockThreshold must be a non-negative integer')
    .toInt(),
  body('rfidTagId')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('rfidTagId must not exceed 50 characters'),
];

export const updateProductRules = [
  param('id').isUUID(4).withMessage('Invalid product ID'),
  body('name').optional().trim().isLength({ max: 150 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('unit').optional().trim().isLength({ max: 20 }),
  body('categoryId').optional().isUUID(4),
  body('lowStockThreshold').optional().isInt({ min: 0 }).toInt(),
  body('isActive').optional().isBoolean(),
];

export const listProductsRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().trim().isLength({ max: 100 }),
  query('categoryId').optional().isUUID(4),
  query('isActive').optional().isBoolean(),
];

export const assignRfidRules = [
  param('id').isUUID(4).withMessage('Invalid product ID'),
  body('rfidTagId')
    .trim()
    .notEmpty().withMessage('rfidTagId is required')
    .isLength({ max: 50 }).withMessage('rfidTagId must not exceed 50 characters'),
];
