import { body } from 'express-validator';

/**
 * Validation rules for the login endpoint.
 * Validates email format and that password is not empty.
 */
export const loginRules = [
  body('email')
    .isEmail().withMessage('A valid email is required')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

/**
 * Validation rules for the change-password endpoint.
 * Validates current password, new password strength, and confirmation match.
 */
export const changePasswordRules = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
    .matches(/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, and one digit'),
  body('confirmPassword')
    .custom((val, { req }) => {
      if (val !== req.body.newPassword) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
];
