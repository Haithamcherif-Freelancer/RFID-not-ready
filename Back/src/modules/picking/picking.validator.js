import { body, query, param } from 'express-validator';

export const createSessionRules = [
  body('orderId')
    .isUUID(4).withMessage('orderId must be a valid UUID v4'),
  body('workerId')
    .optional()
    .isUUID(4).withMessage('workerId must be a valid UUID v4'),
];

export const assignWorkerRules = [
  param('id').isUUID(4).withMessage('Invalid picking session ID'),
  body('workerId')
    .isUUID(4).withMessage('workerId must be a valid UUID v4'),
];

export const updateTaskRules = [
  param('id').isUUID(4).withMessage('Invalid session ID'),
  param('taskId').isUUID(4).withMessage('Invalid task ID'),
  body('status')
    .isIn(['IN_PROGRESS', 'PICKED', 'SKIPPED'])
    .withMessage('status must be IN_PROGRESS, PICKED, or SKIPPED'),
  body('pickedQuantity')
    .optional()
    .isInt({ min: 0 }).withMessage('pickedQuantity must be a non-negative integer')
    .toInt(),
  body('confirmedByRfid')
    .optional()
    .trim()
    .isLength({ max: 50 }),
];

export const listPickingRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('status')
    .optional()
    .isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'ABANDONED']),
  query('workerId').optional().isUUID(4),
];
