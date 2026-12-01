import { verifyToken } from '../utils/token.js';
import { AuthenticationError } from '../utils/errors.js';

/**
 * Authentication middleware.
 * Validates the Bearer JWT token and attaches decoded payload to req.user.
 *
 * req.user shape:
 *   { sub: string, email: string, role: 'ADMIN'|'MANAGER'|'WORKER', workerId: string|null }
 */
export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('No authentication token provided.');
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw new AuthenticationError('Malformed authorization header.');
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    next(err);
  }
};
