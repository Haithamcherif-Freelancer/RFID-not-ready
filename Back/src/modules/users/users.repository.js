import { database } from '../../config/database.js';
import { logger } from '../../utils/logger.js';

const mapUser = (row) => row ? { ...row, role: String(row.role).toLowerCase() } : null;

// Fallback store seeded from ah-werehouse.sql when MySQL (127.0.0.1:3306) is not running
const fallbackUsers = [
  { id: 1, name: 'Admin AH', email: 'admin@ah.tn', password: '1234', role: 'admin', nfc_card_uid: null, is_present: 1, last_check_in: null, last_check_out: null },
  { id: 2, name: 'Chef Magasin', email: 'chef@ah.tn', password: '1234', role: 'chef', nfc_card_uid: null, is_present: 1, last_check_in: null, last_check_out: null },
  { id: 3, name: 'Worker Ahmed', email: 'worker1@ah.tn', password: '1234', role: 'worker', nfc_card_uid: 'A1:B2:C3:D4', is_present: 0, last_check_in: null, last_check_out: null },
  { id: 4, name: 'Worker Sami', email: 'worker2@ah.tn', password: '1234', role: 'worker', nfc_card_uid: 'E5:F6:07:18', is_present: 0, last_check_in: null, last_check_out: null },
];

const isDbDown = (err) => ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST'].includes(err?.code);

export const usersRepository = {
  findAll: async ({ page = 1, limit = 20, offset = 0, search = '', role }) => {
    try {
      const values = [];
      const clauses = [];
      if (search) {
        clauses.push('(name LIKE ? OR email LIKE ?)');
        values.push(`%${search}%`, `%${search}%`);
      }
      if (role) {
        clauses.push('role = ?');
        values.push(String(role).toLowerCase());
      }
      const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const [[countRow], [rows]] = await Promise.all([
        database.query(`SELECT COUNT(*) AS count FROM users ${where}`, values),
        database.query(`SELECT * FROM users ${where} ORDER BY id LIMIT ? OFFSET ?`, [...values, limit, offset]),
      ]);
      return { rows: rows.map(mapUser), count: countRow[0].count };
    } catch (err) {
      if (!isDbDown(err)) throw err;
      logger.warn('[DB FALLBACK] MySQL unavailable — serving fallbackUsers for findAll');
      let list = [...fallbackUsers];
      if (search) {
        const q = search.toLowerCase();
        list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
      }
      if (role) list = list.filter((u) => u.role === String(role).toLowerCase());
      return { rows: list.slice(offset, offset + limit).map(mapUser), count: list.length };
    }
  },

  findById: async (id) => {
    try {
      const [rows] = await database.query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
      return mapUser(rows[0]);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      return mapUser(fallbackUsers.find((u) => String(u.id) === String(id)));
    }
  },

  findByEmail: async (email) => {
    if (!email) return null;
    try {
      const [rows] = await database.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
      return mapUser(rows[0]);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      logger.warn('[DB FALLBACK] MySQL unavailable — serving fallbackUsers for findByEmail');
      return mapUser(fallbackUsers.find((u) => u.email.toLowerCase() === email.toLowerCase()));
    }
  },

  findByNfc: async (nfcUid) => {
    if (!nfcUid) return null;
    try {
      const [rows] = await database.query('SELECT * FROM users WHERE nfc_card_uid = ? LIMIT 1', [nfcUid]);
      return mapUser(rows[0]);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      return mapUser(fallbackUsers.find((u) => u.nfc_card_uid?.toLowerCase() === nfcUid.toLowerCase()));
    }
  },

  create: async (data) => {
    try {
      const [result] = await database.query(
        'INSERT INTO users (name, email, password, role, nfc_card_uid, is_present) VALUES (?, ?, ?, ?, ?, ?)',
        [
          data.name,
          data.email,
          data.password || '1234',
          data.role || 'worker',
          data.nfc_card_uid || null,
          data.is_present ? 1 : 0,
        ],
      );
      return usersRepository.findById(result.insertId);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const created = {
        id: fallbackUsers.length + 1,
        name: data.name,
        email: data.email,
        password: data.password || '1234',
        role: (data.role || 'worker').toLowerCase(),
        nfc_card_uid: data.nfc_card_uid || null,
        is_present: data.is_present ? 1 : 0,
        last_check_in: null,
        last_check_out: null,
      };
      fallbackUsers.push(created);
      return mapUser(created);
    }
  },

  update: async (id, data) => {
    try {
      const allowed = ['name', 'email', 'password', 'role', 'nfc_card_uid', 'is_present', 'last_check_in', 'last_check_out'];
      const entries = Object.entries(data).filter(([key]) => allowed.includes(key));
      if (!entries.length) return usersRepository.findById(id);
      const assignments = entries.map(([key]) => `${key} = ?`).join(', ');
      await database.query(`UPDATE users SET ${assignments} WHERE id = ?`, [...entries.map(([, value]) => value), id]);
      return usersRepository.findById(id);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const user = fallbackUsers.find((u) => String(u.id) === String(id));
      if (user) Object.assign(user, data);
      return mapUser(user);
    }
  },
};
