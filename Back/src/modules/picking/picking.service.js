import { pickingRepository } from './picking.repository.js';
import { workersRepository } from '../workers/workers.repository.js';
import { mqttBoundary } from '../../integrations/mqtt/mqttBoundary.js';
import { NotFoundError, ConflictError } from '../../utils/errors.js';
import { buildPagination, buildMeta } from '../../utils/pagination.js';
import { logger } from '../../utils/logger.js';

export const pickingService = {
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, status, workerId } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await pickingRepository.findAll({
      ...pagination,
      status,
      workerId,
    });
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },

  getMySession: async (currentUser) => {
    if (!currentUser.workerId) {
      throw new NotFoundError('No worker profile associated with this account');
    }
    const session = await pickingRepository.findMySession(currentUser.workerId);
    if (!session) {
      throw new NotFoundError('No active picking session assigned to you');
    }
    return session;
  },

  getById: async (id, currentUser) => {
    const session = await pickingRepository.findById(id);
    if (!session) {
      throw new NotFoundError('Picking session not found');
    }
    return session;
  },

  getTasks: async (sessionId, currentUser) => {
    const session = await pickingRepository.findById(sessionId);
    if (!session) {
      throw new NotFoundError('Picking session not found');
    }
    return pickingRepository.findTasks(sessionId);
  },

  create: async (data, currentUser) => {
    const existing = await pickingRepository.findByOrderId(data.orderId);
    if (existing && existing.status !== 'ABANDONED') {
      throw new ConflictError(`Picking session already exists for order ${data.orderId}`);
    }

    const itemsToPick = await pickingRepository.findInventoryItemsForOrder(data.orderId);

    const session = await pickingRepository.create({
      orderId: data.orderId,
      workerId: data.workerId || null,
      status: 'PENDING',
      startedAt: new Date().toISOString(),
    });

    const tasks = itemsToPick.map((item) => ({
      sessionId: session.id,
      productId: item.productId,
      locationId: item.locationId,
      locationCode: item.locationCode,
      quantityToPick: item.quantity,
      pickedQuantity: 0,
      status: 'PENDING',
    }));

    const createdTasks = await pickingRepository.createTasks(session.id, tasks);

    // Trigger Pick-to-Light LEDs through MQTT boundary
    try {
      await mqttBoundary.lightPickingSession(
        createdTasks.map((t) => ({
          locationCode: t.locationCode,
          quantity: t.quantityToPick,
          taskId: t.id,
        })),
        session.id
      );
    } catch (err) {
      logger.warn('[Pick-to-Light] Failed to publish initial LED commands via MQTT', err);
    }

    return {
      ...session,
      tasks: createdTasks,
    };
  },

  assignWorker: async (sessionId, workerId, currentUser) => {
    const session = await pickingRepository.findById(sessionId);
    if (!session) {
      throw new NotFoundError('Picking session not found');
    }

    const busySession = await pickingRepository.findActiveByWorkerId(workerId);
    if (busySession && busySession.id !== sessionId) {
      throw new ConflictError('Worker is already assigned to another active picking session');
    }

    const updated = await pickingRepository.assignWorker(sessionId, workerId);

    try {
      await workersRepository.updateStatus(workerId, 'BUSY');
    } catch (err) {
      logger.warn('Failed to update worker status to BUSY', err);
    }

    return updated;
  },

  updateTask: async (sessionId, taskId, data, currentUser) => {
    const task = await pickingRepository.findTaskById(sessionId, taskId);
    if (!task) {
      throw new NotFoundError('Picking task not found');
    }

    const updatedTask = await pickingRepository.updateTask(sessionId, taskId, data);

    // If marked PICKED, turn off the shelf location LED via Pick-to-Light
    if (data.status === 'PICKED') {
      try {
        await mqttBoundary.clearLocation(task.locationCode, taskId);
      } catch (err) {
        logger.warn(`[Pick-to-Light] Failed to clear LED at location ${task.locationCode}`, err);
      }
    }

    const progress = await pickingRepository.getSessionProgress(sessionId);
    return {
      task: updatedTask,
      progress,
    };
  },

  complete: async (sessionId, currentUser) => {
    const session = await pickingRepository.findById(sessionId);
    if (!session) {
      throw new NotFoundError('Picking session not found');
    }

    const updated = await pickingRepository.updateStatus(sessionId, 'COMPLETED', {
      completedAt: new Date().toISOString(),
    });

    try {
      await mqttBoundary.clearSession(sessionId);
    } catch (err) {
      logger.warn('[Pick-to-Light] Failed to clear session LEDs', err);
    }

    if (session.workerId) {
      try {
        await workersRepository.updateStatus(session.workerId, 'AVAILABLE');
      } catch (err) {
        logger.warn('Failed to update worker status back to AVAILABLE', err);
      }
    }

    return updated;
  },

  abandon: async (sessionId, currentUser) => {
    const session = await pickingRepository.findById(sessionId);
    if (!session) {
      throw new NotFoundError('Picking session not found');
    }

    const updated = await pickingRepository.updateStatus(sessionId, 'ABANDONED');

    try {
      await mqttBoundary.clearSession(sessionId);
    } catch (err) {
      logger.warn('[Pick-to-Light] Failed to clear session LEDs on abandon', err);
    }

    if (session.workerId) {
      try {
        await workersRepository.updateStatus(session.workerId, 'AVAILABLE');
      } catch (err) {
        logger.warn('Failed to release worker on session abandon', err);
      }
    }

    return updated;
  },
};
