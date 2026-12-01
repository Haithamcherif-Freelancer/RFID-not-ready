import jwt from 'jsonwebtoken';
import { authConfig } from '../config/auth.config.js';
import { AuthenticationError } from './errors.js';

/**
 * Sign a JWT token.
 * @param {{ sub:string, email:string, role:string, workerId:string|null }} payload
 * @returns {string} Signed JWT
 */
export const signToken = (payload) => {
  return jwt.sign(payload, authConfig.jwtSecret, {
    expiresIn: authConfig.jwtExpiresIn,
  });
};

/**
 * Verify and decode a JWT token.
 * @param {string} token
 * @returns {{ sub:string, email:string, role:string, workerId:string|null, iat:number, exp:number }}
 * @throws {AuthenticationError} if token is invalid or expired
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, authConfig.jwtSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AuthenticationError('Token has expired. Please log in again.');
    }
    throw new AuthenticationError('Invalid token. Please log in again.');
  }
};
