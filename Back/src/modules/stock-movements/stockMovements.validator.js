import { query, param } from 'express-validator';

export const listMovementsRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('productId').optional().isUUID(4),
  query('locationId').optional().isUUID(4),
  query('type')
    .optional()
    .isIn(['IN', 'OUT', 'ADJUSTMENT', 'PICKING', 'RETURN', 'RESERVATION', 'RELEASE'])
    .withMessage('type must be one of IN, OUT, ADJUSTMENT, PICKING, RETURN, RESERVATION, RELEASE'),
  query('startDate').optional().isISO8601().withMessage('startDate must be valid ISO8601 format'),
  query('endDate').optional().isISO8601().withMessage('endDate must be valid ISO8601 format'),
];
