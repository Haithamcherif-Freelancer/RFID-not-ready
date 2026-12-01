import { body, query, param } from 'express-validator';

/**
 * Validation rules for creating a new user.
 */
export const createUserRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Email must be a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one digit'),

  body('firstName')
    .trim()
    .notEmpty().withMessage('First name is required')
    .isLength({ max: 50 }).withMessage('First name must not exceed 50 characters'),

  body('lastName')
    .trim()
    .notEmpty().withMessage('Last name is required')
    .isLength({ max: 50 }).withMessage('Last name must not exceed 50 characters'),

  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(['ADMIN', 'MANAGER', 'WORKER']).withMessage('Role must be one of ADMIN, MANAGER, WORKER'),
];

/**
 * Validation rules for updating an existing user.
 */
export const updateUserRules = [
  param('id')
    .isUUID(4).withMessage('Invalid user ID'),

  body('firstName')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('First name must not exceed 50 characters'),

  body('lastName')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Last name must not exceed 50 characters'),

  body('role')
    .optional()
    .isIn(['ADMIN', 'MANAGER', 'WORKER']).withMessage('Role must be one of ADMIN, MANAGER, WORKER'),
];

/**
 * Validation rules for listing users.
 */
export const listUsersRules = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
    .toInt(),

  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Search term must not exceed 100 characters'),

  query('role')
    .optional()
    .isIn(['ADMIN', 'MANAGER', 'WORKER']).withMessage('Role filter must be one of ADMIN, MANAGER, WORKER'),
];

/**
 * Validation rules for updating a user's active status.
 */
export const updateStatusRules = [
  param('id')
    .isUUID(4).withMessage('Invalid user ID'),

  body('isActive')
    .notEmpty().withMessage('isActive is required')
    .isBoolean().withMessage('isActive must be a boolean value'),
];

/**
 * Validation rules for resetting a user's password.
 */
export const resetPasswordRules = [
  param('id')
    .isUUID(4).withMessage('Invalid user ID'),

  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
];
