import { Router } from 'express';
import { param } from 'express-validator';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import * as authController from './auth.controller.js';
import { changePasswordRules, loginRules } from './auth.validator.js';

const router = Router();

/**
 * @route  POST /auth/login
 * @desc   Authenticate user and receive a JWT token
 * @access Public
 */
router.post('/login', validate(loginRules), authController.login);

/**
 * @route  POST /auth/logout
 * @desc   Signal logout (client must discard the JWT)
 * @access Private
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @route  GET /auth/me
 * @desc   Get the currently authenticated user's profile
 * @access Private
 */
router.get('/me', authenticate, authController.getMe);

/**
 * @route  PUT /auth/change-password
 * @desc   Change the authenticated user's password
 * @access Private
 */
router.put('/change-password', authenticate, validate(changePasswordRules), authController.changePassword);

export { router as authRouter };
