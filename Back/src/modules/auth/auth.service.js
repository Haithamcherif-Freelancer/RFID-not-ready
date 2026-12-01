import { AuthenticationError, NotFoundError, ValidationError } from '../../utils/errors.js';
import { comparePassword, hashPassword } from '../../utils/hash.js';
import { signToken } from '../../utils/token.js';
import { authRepository } from './auth.repository.js';

/**
 * Strips sensitive fields from a user object before returning it to the client.
 * @param {object} user - The raw user record from the database.
 * @returns {object} A safe user object without password.
 */
const sanitizeUser = (user) => {
  const { password, passwordHash, ...safeUser } = user;
  return safeUser;
};

export const authService = {
  login: async (email, password) => {
    const user = await authRepository.findByEmail(email);

    if (!user) {
      throw new AuthenticationError('Invalid credentials');
    }

    let passwordMatches = false;
    if (user.password === password) {
      passwordMatches = true;
    } else if (user.passwordHash) {
      passwordMatches = await comparePassword(password, user.passwordHash);
    }

    if (!passwordMatches) {
      throw new AuthenticationError('Invalid credentials');
    }

    const token = signToken({
      sub: String(user.id),
      email: user.email,
      role: (user.role || 'worker').toUpperCase(),   // admin|chef|worker → ADMIN|CHEF|WORKER
      workerId: String(user.id),
    });

    return { token, user: sanitizeUser(user) };
  },

  getProfile: async (userId) => {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return sanitizeUser(user);
  },
  getMe: async (userId) => {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return sanitizeUser(user);
  },

  changePassword: async (userId, currentPassword, newPassword) => {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    let passwordMatches = (user.password === currentPassword);
    if (!passwordMatches && user.passwordHash) {
      passwordMatches = await comparePassword(currentPassword, user.passwordHash);
    }

    if (!passwordMatches) {
      throw new AuthenticationError('Current password is incorrect');
    }

    const newHashed = await hashPassword(newPassword);
    await authRepository.updatePassword(userId, newHashed);
    return { message: 'Password updated successfully' };
  },
};
