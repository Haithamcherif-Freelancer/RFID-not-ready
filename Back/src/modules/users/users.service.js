import { NotFoundError, ConflictError, ValidationError } from '../../utils/errors.js';
import { hashPassword } from '../../utils/hash.js';
import { buildPagination } from '../../utils/pagination.js';
import { usersRepository } from './users.repository.js';

/**
 * Strip sensitive fields from a user object before returning it to callers.
 * @param {object} user - Raw user record from the repository.
 * @returns {object} User object without passwordHash.
 */
const safeUser = (user) => {
  const safe = { ...user };
  delete safe.passwordHash;
  return safe;
};

export const usersService = {
  /**
   * List users with pagination, optional search and role filter.
   * @param {object} query - Request query params (page, limit, search, role).
   * @param {object} currentUser - Authenticated user (from JWT payload).
   * @returns {Promise<{ data: object[], meta: object }>}
   */
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, search = '', role } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await usersRepository.findAll({ ...pagination, search, role });
    return {
      data: rows.map(safeUser),
      meta: {
        page: Number(page),
        limit: Number(limit),
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  },

  /**
   * Get a single user by ID, excluding sensitive fields.
   * @param {string} id - User UUID.
   * @param {object} currentUser - Authenticated user.
   * @returns {Promise<object>} Safe user object.
   */
  getById: async (id, currentUser) => {
    const user = await usersRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    return safeUser(user);
  },

  /**
   * Create a new user after checking for email uniqueness and hashing the password.
   * @param {object} data - User payload (email, password, firstName, lastName, role).
   * @param {object} currentUser - Authenticated user performing the action.
   * @returns {Promise<object>} Newly created safe user object.
   */
  create: async (data, currentUser) => {
    const existing = await usersRepository.findByEmail(data.email);
    if (existing) throw new ConflictError('Email already in use');

    const passwordHash = await hashPassword(data.password);
    const created = await usersRepository.create({
      ...data,
      passwordHash,
      createdById: currentUser.sub,
    });
    return safeUser(created);
  },

  /**
   * Update a user's profile fields (firstName, lastName, role).
   * @param {string} id - User UUID.
   * @param {object} data - Fields to update.
   * @param {object} currentUser - Authenticated user performing the action.
   * @returns {Promise<object>} Updated safe user object.
   */
  update: async (id, data, currentUser) => {
    const user = await usersRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    const updated = await usersRepository.update(id, data);
    return safeUser(updated);
  },

  /**
   * Soft-delete a user. Prevents an admin from deleting their own account.
   * @param {string} id - User UUID.
   * @param {object} currentUser - Authenticated user performing the action.
   * @returns {Promise<void>}
   */
  remove: async (id, currentUser) => {
    const user = await usersRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    if (id === currentUser.sub) {
      throw new ValidationError('Cannot delete your own account');
    }
    await usersRepository.softDelete(id);
  },

  /**
   * Activate or deactivate a user account. Prevents self-deactivation.
   * @param {string} id - User UUID.
   * @param {boolean} isActive - New active status.
   * @param {object} currentUser - Authenticated user performing the action.
   * @returns {Promise<object>} Updated safe user object.
   */
  updateStatus: async (id, isActive, currentUser) => {
    const user = await usersRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    if (id === currentUser.sub) {
      throw new ValidationError('Cannot deactivate your own account');
    }
    const updated = await usersRepository.updateStatus(id, isActive);
    return safeUser(updated);
  },

  /**
   * Reset a user's password by hashing the new password and persisting it.
   * @param {string} id - User UUID.
   * @param {string} newPassword - Plain-text new password.
   * @param {object} currentUser - Authenticated user performing the action.
   * @returns {Promise<{ message: string }>}
   */
  resetPassword: async (id, newPassword, currentUser) => {
    const user = await usersRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    const hashedPassword = await hashPassword(newPassword);
    await usersRepository.updatePassword(id, hashedPassword);
    return { message: 'Password reset successfully' };
  },
};
