import { query } from 'express-validator';

export const dateRangeRules = [
  query('startDate').optional().isISO8601().withMessage('startDate must be valid ISO8601'),
  query('endDate').optional().isISO8601().withMessage('endDate must be valid ISO8601'),
];

export const exportRules = [
  query('type')
    .isIn(['orders', 'stock', 'picking'])
    .withMessage('export type must be orders, stock, or picking'),
  query('format')
    .optional()
    .isIn(['csv', 'json'])
    .withMessage('export format must be csv or json'),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
];
