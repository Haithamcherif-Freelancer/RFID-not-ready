import { NotFoundError, ConflictError } from '../../utils/errors.js';
import { buildPagination } from '../../utils/pagination.js';
import { logger } from '../../utils/logger.js';
import { workersRepository } from './workers.repository.js';

export const workersService = {
  /**
   * List workers with pagination, optional search, and optional status filter.
   * @param {object} query - Request query parameters
   * @param {object} currentUser - Authenticated user (JWT payload)
   * @returns {Promise<{ data: object[], meta: object }>}
   */
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, search = '', status } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await workersRepository.findAll({
      ...pagination,
      search,
      status,
    });
    return {
      data: rows,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  },

  /**
   * Get a single worker by ID.
   * @param {string} id - Worker UUID
   * @param {object} currentUser - Authenticated user (JWT payload)
   * @returns {Promise<object>}
   */
  getById: async (id, currentUser) => {
    const worker = await workersRepository.findById(id);
    if (!worker) throw new NotFoundError('Worker not found');
    return worker;
  },

  /**
   * Create a new worker.
   * NOTE: userId should reference a valid user with WORKER role.
   *       Once Ahmed wires the DB, add a usersRepository.findById(data.userId)
   *       check here and throw NotFoundError if the user doesn't exist.
   * NOTE: If rfidTagId is provided it must be unique across workers.
   * @param {object} data - Body fields (userId, rfidTagId?, zoneId?)
   * @param {object} currentUser - Authenticated user (JWT payload)
   * @returns {Promise<object>} Created worker
   */
  create: async (data, currentUser) => {
    // Guard: userId must not already own a worker profile
    const existing = await workersRepository.findByUserId(data.userId);
    if (existing) {
      throw new ConflictError('A worker profile already exists for this user');
    }

    // Guard: rfidTagId must be unique when supplied
    if (data.rfidTagId) {
      const tagTaken = await workersRepository.findByRfidTag(data.rfidTagId);
      if (tagTaken) {
        throw new ConflictError('This RFID tag is already assigned to another worker');
      }
    }

    logger.info({ userId: data.userId }, 'Creating new worker profile');
    return workersRepository.create({
      ...data,
      status: 'AVAILABLE',
      createdById: currentUser.sub,
    });
  },

  /**
   * Update an existing worker's fields.
   * @param {string} id - Worker UUID
   * @param {object} data - Fields to update
   * @param {object} currentUser - Authenticated user (JWT payload)
   * @returns {Promise<object>} Updated worker
   */
  update: async (id, data, currentUser) => {
    const worker = await workersRepository.findById(id);
    if (!worker) throw new NotFoundError('Worker not found');

    // Guard: if changing rfidTagId, ensure uniqueness
    if (data.rfidTagId && data.rfidTagId !== worker.rfidTagId) {
      const tagTaken = await workersRepository.findByRfidTag(data.rfidTagId);
      if (tagTaken) {
        throw new ConflictError('This RFID tag is already assigned to another worker');
      }
    }

    return workersRepository.update(id, data);
  },

  /**
   * Soft-delete a worker.
   * @param {string} id - Worker UUID
   * @param {object} currentUser - Authenticated user (JWT payload)
   * @returns {Promise<void>}
   */
  remove: async (id, currentUser) => {
    const worker = await workersRepository.findById(id);
    if (!worker) throw new NotFoundError('Worker not found');
    logger.info({ workerId: id, removedBy: currentUser.sub }, 'Soft-deleting worker');
    await workersRepository.softDelete(id);
  },

  /**
   * Update only the status of a worker (AVAILABLE | BUSY | OFFLINE).
   * Used by RFID scan events and manual overrides.
   * @param {string} id - Worker UUID
   * @param {string} status - New status value
   * @param {object} currentUser - Authenticated user (JWT payload)
   * @returns {Promise<object>} Updated worker
   */
  updateStatus: async (id, status, currentUser) => {
    const worker = await workersRepository.findById(id);
    if (!worker) throw new NotFoundError('Worker not found');
    logger.info({ workerId: id, status }, 'Updating worker status');
    return workersRepository.updateStatus(id, status);
  },

  /**
   * Get paginated picking history for a specific worker.
   * @param {string} id - Worker UUID
   * @param {object} query - Request query parameters (page, limit)
   * @param {object} currentUser - Authenticated user (JWT payload)
   * @returns {Promise<{ data: object[], meta: object }>}
   */
  getPickingHistory: async (id, query, currentUser) => {
    const { page = 1, limit = 20 } = query;
    const pagination = buildPagination(page, limit);

    const worker = await workersRepository.findById(id);
    if (!worker) throw new NotFoundError('Worker not found');

    const { rows, count } = await workersRepository.findPickingHistory(id, pagination);
    return {
      data: rows,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  },
};
