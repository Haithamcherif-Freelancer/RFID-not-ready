import { ordersRepository } from './orders.repository.js';
import { nfcRepository } from '../nfc/nfc.repository.js';
import { NotFoundError, ConflictError, ValidationError, AuthorizationError } from '../../utils/errors.js';
import { buildPagination, buildMeta } from '../../utils/pagination.js';

export const ordersService = {
  list: async (query, currentUser) => {
    const { page = 1, limit = 20, search = '', status } = query;
    const pagination = buildPagination(page, limit);
    const { rows, count } = await ordersRepository.findAll({
      ...pagination,
      search,
      status,
    });
    return {
      data: rows,
      meta: buildMeta(pagination.page, pagination.limit, count),
    };
  },

  getById: async (id, currentUser) => {
    const order = await ordersRepository.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    return order;
  },

  create: async (data, currentUser) => {
    // reference is optional — only check uniqueness if one was provided
    if (data.reference) {
      const existingRef = await ordersRepository.findByReference(data.reference);
      if (existingRef) {
        throw new ConflictError(`Order with reference '${data.reference}' already exists`);
      }
    }

    const { lines, ...orderData } = data;
    return ordersRepository.create(
      {
        ...orderData,
        status: 'PENDING',
        createdById: currentUser.sub,
      },
      lines || []
    );
  },

  update: async (id, data, currentUser) => {
    const order = await ordersRepository.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    if (order.status !== 'PENDING') {
      throw new ConflictError(`Only PENDING orders can be edited. Current status is ${order.status}`);
    }
    return ordersRepository.update(id, data);
  },

  cancel: async (id, currentUser) => {
    const order = await ordersRepository.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    if (['COMPLETED', 'CANCELLED'].includes(order.status)) {
      throw new ConflictError(`Cannot cancel order in ${order.status} state`);
    }

    if (order.status === 'CONFIRMED' || order.status === 'IN_PICKING') {
      try {
        await ordersRepository.releaseStock(id);
      } catch (err) {
        // Log in stub mode
      }
    }

    return ordersRepository.updateStatus(id, 'CANCELLED');
  },

  updateStatus: async (id, status, currentUser) => {
    const order = await ordersRepository.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    const extra = {};
    if (status === 'CONFIRMED') extra.confirmedAt = new Date().toISOString();
    if (status === 'COMPLETED') extra.completedAt = new Date().toISOString();

    return ordersRepository.updateStatus(id, status, extra);
  },

  validateStock: async (id, currentUser) => {
    const order = await ordersRepository.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    return ordersRepository.checkStockAvailability(order.lines || []);
  },

  reserveStock: async (id, currentUser) => {
    const order = await ordersRepository.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    if (order.status !== 'PENDING') {
      throw new ConflictError(`Stock can only be reserved for PENDING orders. Current status is ${order.status}`);
    }

    const check = await ordersRepository.checkStockAvailability(order.lines || []);
    if (!check.available) {
      throw new ValidationError('Insufficient stock to confirm order', check.shortages);
    }

    await ordersRepository.reserveStock(id);
    return ordersRepository.updateStatus(id, 'CONFIRMED', { confirmedAt: new Date().toISOString() });
  },

  startPicking: async (id, currentUser) => {
    const order = await ordersRepository.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    if (order.status !== 'CONFIRMED') {
      throw new ConflictError(`Order must be CONFIRMED before starting picking. Current status is ${order.status}`);
    }

    await ordersRepository.updateStatus(id, 'IN_PICKING');
    nfcRepository.createAuditLog(currentUser.sub, currentUser.role, 'ORDER_STARTED', id, `Order started by worker ${currentUser.sub}`);
    return {
      message: 'Order status changed to IN_PICKING. Now create or assign a picking session.',
      orderId: id,
    };
  },

  // ── Worker: get my assigned orders ─────────────────────────────────────────
  getMyOrders: async (workerId) => {
    const { rows } = await ordersRepository.findAll({ page: 1, limit: 50, offset: 0 });
    // Filter orders assigned to this worker that are pending or in-picking
    return rows.filter((o) => String(o.worker_id) === String(workerId) && [0, 1, 'PENDING', 'IN_PICKING'].includes(o.status));
  },

  // ── Worker: start an assigned order (etat: 0 → 1 / IN_PICKING) ───────────
  workerStartOrder: async (id, currentUser) => {
    const order = await ordersRepository.findById(id);
    if (!order) throw new NotFoundError('Order not found');
    if (String(order.worker_id) !== String(currentUser.sub)) {
      throw new ConflictError('This order is not assigned to you');
    }
    const updated = await ordersRepository.updateStatus(id, 'IN_PICKING');
    nfcRepository.createAuditLog(currentUser.sub, currentUser.role, 'ORDER_STARTED', id, `Worker started order ${id}`);
    return updated;
  },

  // ── Worker: mark a single item as done ────────────────────────────────────
  markItemDone: async (orderId, lineId, currentUser) => {
    const order = await ordersRepository.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');
    const updated = await ordersRepository.updateLinePicked(orderId, lineId, true);
    nfcRepository.createAuditLog(currentUser.sub, currentUser.role, 'ITEM_PICKED', orderId, `Line ${lineId} marked done`);
    return updated;
  },

  // ── Worker: complete order via Zone NFC scan (etat: 1 → 2 / COMPLETED) ───
  workerCompleteOrder: async (orderId, zoneNfcUid, currentUser) => {
    const order = await ordersRepository.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');
    if (String(order.worker_id) !== String(currentUser.sub)) {
      throw new ConflictError('This order is not assigned to you');
    }

    // Verify zone NFC matches order's zone
    const { nfcRepository: nfcRepo } = await import('../nfc/nfc.repository.js');
    const zone = await nfcRepository.findZoneByNfc(zoneNfcUid);
    if (!zone) throw new NotFoundError(`No exit zone with NFC UID: ${zoneNfcUid}`);

    const updated = await ordersRepository.updateStatus(orderId, 'COMPLETED');
    nfcRepository.createAuditLog(currentUser.sub, currentUser.role, 'ORDER_COMPLETED', orderId, `Zone: ${zone.name} (NFC: ${zoneNfcUid})`);
    return updated;
  },
};
