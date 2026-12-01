import { database } from '../../config/database.js';

const isDbDown = (err) => ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST'].includes(err?.code);

const statusNames = ['PENDING', 'CONFIRMED', 'IN_PICKING', 'COMPLETED', 'CANCELLED'];
const statusNumbers = Object.fromEntries(statusNames.map((name, index) => [name, index]));

const fallbackOrders = [
  {
    id: 101,
    factory_name: 'Usine Nord',
    worker_id: 3,
    status: 0,
    led_color: 'Red',
    zone_sortie_id: 1,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    assigned_at: null,
    started_at: null,
    completed_at: null,
    items: [
      { id: 1, order_id: 101, product_id: 1, productName: 'Capteur Temperature', led_index: 0, quantity: 3, picked: 0, picked_at: null },
      { id: 2, order_id: 101, product_id: 4, productName: 'Decor Plastic', led_index: 3, quantity: 2, picked: 0, picked_at: null },
    ],
  },
  {
    id: 102,
    factory_name: 'Usine Sud',
    worker_id: 4,
    status: 2,
    led_color: 'Green',
    zone_sortie_id: 2,
    created_at: new Date(Date.now() - 7200000).toISOString(),
    assigned_at: null,
    started_at: new Date(Date.now() - 7000000).toISOString(),
    completed_at: new Date(Date.now() - 6800000).toISOString(),
    items: [
      { id: 3, order_id: 102, product_id: 6, productName: 'Green LED', led_index: 5, quantity: 4, picked: 1, picked_at: new Date().toISOString() },
    ],
  },
];

const mapOrder = (row, items = []) => row ? {
  ...row,
  // Keep numeric etat AND provide string status for compatibility
  etat: typeof row.status === 'number' ? row.status : (statusNumbers[row.status] ?? 0),
  status: typeof row.status === 'number' ? statusNames[row.status] || 'PENDING' : row.status,
  reference: `ORD-${row.id}`,
  lines: items.map((item) => ({
    ...item,
    picked: item.picked ? item.quantity : 0,
  })),
} : null;

export const ordersRepository = {
  findAll: async ({ page = 1, limit = 20, offset = 0, search = '', status }) => {
    try {
      const values = [];
      const clauses = [];
      if (search) {
        clauses.push('(CAST(id AS CHAR) LIKE ? OR factory_name LIKE ?)');
        values.push(`%${search}%`, `%${search}%`);
      }
      if (status) {
        clauses.push('status = ?');
        values.push(statusNumbers[status] ?? 0);
      }
      const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const [[countRow], [rows]] = await Promise.all([
        database.query(`SELECT COUNT(*) AS count FROM orders ${where}`, values),
        database.query(`SELECT * FROM orders ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, [...values, limit, offset]),
      ]);
      return { rows: rows.map((row) => mapOrder(row)), count: countRow[0].count };
    } catch (err) {
      if (!isDbDown(err)) throw err;
      let list = [...fallbackOrders];
      if (search) list = list.filter((o) => `${o.id} ${o.factory_name}`.toLowerCase().includes(search.toLowerCase()));
      if (status) list = list.filter((o) => statusNames[o.status] === status);
      return { rows: list.slice(offset, offset + limit).map((o) => mapOrder(o, o.items)), count: list.length };
    }
  },

  findById: async (id) => {
    try {
      const [orders] = await database.query('SELECT * FROM orders WHERE id = ? LIMIT 1', [id]);
      if (!orders[0]) return null;
      const [items] = await database.query(
        'SELECT oi.*, p.name AS productName, p.led_index FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?',
        [id],
      );
      return mapOrder(orders[0], items);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const found = fallbackOrders.find((o) => String(o.id) === String(id));
      return found ? mapOrder(found, found.items) : null;
    }
  },

  findByReference: async (reference) => {
    const match = /^ORD-(\d+)$/i.exec(reference || '');
    return match ? ordersRepository.findById(match[1]) : null;
  },

  create: async (orderData, lines = []) => {
    try {
      const connection = await database.getConnection();
      try {
        await connection.beginTransaction();
        const [result] = await connection.query(
          'INSERT INTO orders (factory_name, worker_id, status, led_color, zone_sortie_id, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
          [orderData.factory_name || orderData.customer || 'Usine Nord', orderData.worker_id || null, 0, orderData.led_color || 'GREEN', orderData.zone_sortie_id || 1],
        );
        for (const line of lines) {
          await connection.query(
            'INSERT INTO order_items (order_id, product_id, quantity, picked, picked_at) VALUES (?, ?, ?, 0, NULL)',
            [result.insertId, line.productId, line.quantity],
          );
        }
        await connection.commit();
        return ordersRepository.findById(result.insertId);
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const newId = (fallbackOrders[0]?.id || 100) + fallbackOrders.length + 1;
      const created = {
        id: newId,
        factory_name: orderData.factory_name || orderData.customer || 'Usine Nord',
        worker_id: orderData.worker_id || null,
        status: 0,
        led_color: orderData.led_color || 'Green',
        zone_sortie_id: orderData.zone_sortie_id || 1,
        created_at: new Date().toISOString(),
        assigned_at: null,
        started_at: null,
        completed_at: null,
        items: lines.map((l, idx) => ({
          id: Date.now() + idx,
          order_id: newId,
          product_id: l.productId,
          quantity: l.quantity,
          picked: 0,
          picked_at: null,
        })),
      };
      fallbackOrders.unshift(created);
      return mapOrder(created, created.items);
    }
  },

  update: async (id, data) => {
    const allowed = ['factory_name', 'worker_id', 'led_color', 'zone_sortie_id'];
    const entries = Object.entries(data).filter(([key]) => allowed.includes(key));
    try {
      if (entries.length) {
        const assignments = entries.map(([key]) => `${key} = ?`).join(', ');
        await database.query(`UPDATE orders SET ${assignments} WHERE id = ?`, [...entries.map(([, value]) => value), id]);
      }
      return ordersRepository.findById(id);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const found = fallbackOrders.find((o) => String(o.id) === String(id));
      if (found) {
        for (const [k, v] of entries) found[k] = v;
      }
      return found ? mapOrder(found, found.items) : null;
    }
  },

  updateStatus: async (id, status) => {
    try {
      const column = status === 'CONFIRMED' ? 'assigned_at' : status === 'IN_PICKING' ? 'started_at' : status === 'COMPLETED' ? 'completed_at' : null;
      const values = [statusNumbers[status] ?? 0, id];
      await database.query(
        column ? `UPDATE orders SET status = ?, ${column} = NOW() WHERE id = ?` : 'UPDATE orders SET status = ? WHERE id = ?',
        values,
      );
      return ordersRepository.findById(id);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const found = fallbackOrders.find((o) => String(o.id) === String(id));
      if (found) {
        found.status = statusNumbers[status] ?? 0;
        if (status === 'IN_PICKING') found.started_at = new Date().toISOString();
        if (status === 'COMPLETED') found.completed_at = new Date().toISOString();
      }
      return found ? mapOrder(found, found.items) : null;
    }
  },

  updateLinePicked: async (orderId, lineId, picked) => {
    try {
      await database.query(
        'UPDATE order_items SET picked = ?, picked_at = ? WHERE id = ? AND order_id = ?',
        [picked ? 1 : 0, picked ? new Date() : null, lineId, orderId],
      );
      return ordersRepository.findById(orderId);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const found = fallbackOrders.find((o) => String(o.id) === String(orderId));
      if (found) {
        const line = found.items.find((it) => String(it.id) === String(lineId));
        if (line) {
          line.picked = picked ? 1 : 0;
          line.picked_at = picked ? new Date().toISOString() : null;
        }
      }
      return found ? mapOrder(found, found.items) : null;
    }
  },
};
