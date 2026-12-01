import bcrypt from 'bcryptjs';
import { authConfig } from '../config/auth.config.js';

/**
 * Hash a plain-text password.
 * @param {string} password
 * @returns {Promise<string>} bcrypt hash
 */
export const hashPassword = async (password) => {
  return bcrypt.hash(password, authConfig.bcryptRounds);
};

/**
 * Compare a plain-text password with a bcrypt hash.
 * @param {string} password - Plain text
 * @param {string} hash     - Stored bcrypt hash
 * @returns {Promise<boolean>}
 */
export const comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};
