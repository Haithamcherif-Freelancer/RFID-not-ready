/**
 * NFC Service — handles worker check-in/out, zone scan, and order completion.
 */
import { nfcRepository } from './nfc.repository.js';
import { ordersRepository } from '../orders/orders.repository.js';
import { NotFoundError, BadRequestError } from '../../utils/errors.js';

export const nfcService = {
  // ── Worker badge scan at entrance ──────────────────────────────────────────
  workerScan: async (nfcUid) => {
    const user = await nfcRepository.findUserByNfc(nfcUid);
    if (!user) throw new NotFoundError(`No worker found with NFC UID: ${nfcUid}`);

    const isPresent = user.is_present === 1 || user.is_present === true;
    // Toggle presence
    const newPresence = isPresent ? 0 : 1;
    const type = newPresence === 1 ? 'check_in' : 'check_out';

    const updatedUser = await nfcRepository.setPresence(user.id, newPresence === 1);
    const log = nfcRepository.createAttendanceLog(user.id, user.name, type, nfcUid);
    nfcRepository.createAuditLog(user.id, user.role, type === 'check_in' ? 'WORKER_CHECK_IN' : 'WORKER_CHECK_OUT', user.id, `NFC: ${nfcUid}`);

    return { user: updatedUser, attendanceLog: log, type };
  },

  // ── Force check-in (admin/chef can do this manually) ──────────────────────
  forceCheckIn: async (userId, actorId, actorRole) => {
    const user = await nfcRepository.findUserById(userId);
    if (!user) throw new NotFoundError('User not found');
    const updated = await nfcRepository.setPresence(userId, true);
    const log = nfcRepository.createAttendanceLog(userId, user.name, 'check_in', user.nfc_uid || 'MANUAL');
    nfcRepository.createAuditLog(actorId, actorRole, 'WORKER_CHECK_IN', userId, 'Manual check-in by manager');
    return { user: updated, attendanceLog: log };
  },

  // ── Zone de Sortie NFC scan — completes an order ──────────────────────────
  zoneScan: async (nfcUid, orderId, workerId) => {
    const zone = await nfcRepository.findZoneByNfc(nfcUid);
    if (!zone) throw new NotFoundError(`No exit zone found with NFC UID: ${nfcUid}`);

    const order = await ordersRepository.findById(orderId);
    if (!order) throw new NotFoundError(`Order ${orderId} not found`);
    if (order.status !== 'IN_PICKING') {
      throw new BadRequestError(`Order must be IN_PICKING to complete. Current state: ${order.status}`);
    }

    const updated = await ordersRepository.updateStatus(orderId, 'COMPLETED');
    nfcRepository.createAuditLog(workerId, 'worker', 'ORDER_COMPLETED', orderId, `Zone: ${zone.name} (NFC: ${nfcUid})`);

    return { order: updated, zone };
  },

  // ── Attendance + Audit log readers ────────────────────────────────────────
  getAttendanceLogs: (opts) => nfcRepository.getAttendanceLogs(opts),
  getAuditLogs: (opts) => nfcRepository.getAuditLogs(opts),

  // ── Simulate NFC scan (for the mock/demo layer) ───────────────────────────
  simulateWorkerScan: async (userId) => {
    const user = await nfcRepository.findUserById(userId);
    if (!user) throw new NotFoundError('User not found');
    return nfcService.workerScan(user.nfc_uid || user.nfc_card_uid);
  },
};
