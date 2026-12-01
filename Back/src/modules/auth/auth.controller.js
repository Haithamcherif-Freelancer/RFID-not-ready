import { successResponse } from '../../utils/response.js';
import { authService } from './auth.service.js';

/**
 * Handles user login. Validates credentials and returns a JWT token with user data.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body.email, req.body.password);
    return successResponse(res, result, 200);
  } catch (err) {
    next(err);
  }
};

/**
 * Handles user logout. Since JWTs are stateless, the client is responsible for
 * dropping the token. This endpoint confirms the logout intent server-side.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const logout = async (req, res, next) => {
  try {
    return successResponse(res, { message: 'Logged out successfully' }, 200);
  } catch (err) {
    next(err);
  }
};

/**
 * Returns the profile of the currently authenticated user.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user.sub);
    return successResponse(res, user);
  } catch (err) {
    next(err);
  }
};

/**
 * Allows the authenticated user to change their own password.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const changePassword = async (req, res, next) => {
  try {
    const result = await authService.changePassword(
      req.user.sub,
      req.body.currentPassword,
      req.body.newPassword,
    );
    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
};
