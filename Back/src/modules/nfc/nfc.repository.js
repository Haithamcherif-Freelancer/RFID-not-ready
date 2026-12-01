/**
 * NFC Repository — wraps the `users` and `exit_zones` tables (via usersRepository & warehousesRepository).
 * Also manages in-memory AttendanceLog and AuditLog until a DB table is wired.
 */
import { usersRepository } from '../users/users.repository.js';
import { warehousesRepository } from '../warehouses/warehouses.repository.js';

// ── In-memory stores (replace with DB tables when schema is extended) ─────────
let attendanceLogs = [];
let auditLogs = [];
let logIdSeq = 1;

// ── Helpers ───────────────────────────────────────────────────────────────────
const mapUser = (row) => row ? {
  ...row,
  role: String(row.role).toLowerCase(),
  nfc_uid: row.nfc_card_uid,
} : null;

// ── User / Worker NFC lookup ──────────────────────────────────────────────────
export const nfcRepository = {
  findUserByNfc: async (nfcUid) => {
    const user = await usersRepository.findByNfc(nfcUid);
    return mapUser(user);
  },

  findUserById: async (id) => {
    const user = await usersRepository.findById(id);
    return mapUser(user);
  },

  setPresence: async (userId, isPresent) => {
    const col = isPresent ? 'last_check_in' : 'last_check_out';
    const updated = await usersRepository.update(userId, {
      is_present: isPresent ? 1 : 0,
      [col]: new Date(),
    });
    return mapUser(updated);
  },

  // ── Exit Zone NFC lookup ────────────────────────────────────────────────────
  findZoneByNfc: async (nfcUid) => {
    if (!nfcUid) return null;
    const { rows } = await warehousesRepository.findZonesByWarehouse('wh-ah', {});
    const found = rows.find((z) => z.nfc_tag_uid?.toLowerCase() === nfcUid.toLowerCase());
    return found ? { id: found.id, name: found.name, nfc_uid: found.nfc_tag_uid } : null;
  },

  // ── Attendance Logs ─────────────────────────────────────────────────────────
  createAttendanceLog: (userId, userName, type, nfcUid) => {
    const log = {
      id: `att-${logIdSeq++}`,
      user_id: String(userId),
      user_name: userName,
      type,                      // 'check_in' | 'check_out'
      nfc_uid: nfcUid,
      timestamp: new Date().toISOString(),
    };
    attendanceLogs.unshift(log);
    return log;
  },

  getAttendanceLogs: ({ userId, limit = 100 } = {}) => {
    let list = [...attendanceLogs];
    if (userId) list = list.filter((l) => String(l.user_id) === String(userId));
    return list.slice(0, limit);
  },

  // ── Audit Logs ──────────────────────────────────────────────────────────────
  createAuditLog: (actorId, actorRole, action, targetId, details = '') => {
    const log = {
      id: `log-${logIdSeq++}`,
      actor_id: String(actorId),
      actor_role: actorRole,
      action,
      target_id: String(targetId),
      details,
      timestamp: new Date().toISOString(),
    };
    auditLogs.unshift(log);
    return log;
  },

  getAuditLogs: ({ search, action, limit = 200 } = {}) => {
    let list = [...auditLogs];
    if (action) list = list.filter((l) => l.action === action);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((l) =>
        l.action.toLowerCase().includes(q) ||
        l.actor_id.includes(q) ||
        l.target_id.includes(q) ||
        l.details.toLowerCase().includes(q),
      );
    }
    return list.slice(0, limit);
  },
};
