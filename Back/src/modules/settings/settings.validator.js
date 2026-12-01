import { body } from 'express-validator';

export const updateSettingsRules = [
  body().isObject().withMessage('Request body must be a settings object'),
  body('LOW_STOCK_THRESHOLD')
    .optional()
    .isInt({ min: 0 })
    .withMessage('LOW_STOCK_THRESHOLD must be a non-negative integer'),
  body('SESSION_TIMEOUT_HOURS')
    .optional()
    .isInt({ min: 1, max: 72 })
    .withMessage('SESSION_TIMEOUT_HOURS must be between 1 and 72'),
  body('NOTIFICATION_LOW_STOCK')
    .optional()
    .isBoolean()
    .withMessage('NOTIFICATION_LOW_STOCK must be a boolean'),
  body('NOTIFICATION_ORDER_STATUS')
    .optional()
    .isBoolean()
    .withMessage('NOTIFICATION_ORDER_STATUS must be a boolean'),
  body('SYSTEM_NAME')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('SYSTEM_NAME must not exceed 100 characters'),
];
