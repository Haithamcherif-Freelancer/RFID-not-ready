import { database } from '../../config/database.js';

const isDbDown = (err) => ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST'].includes(err?.code);

const fallbackProducts = [
  { id: 1, name: 'Capteur Temperature', led_index: 0, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 2, name: 'Module Relais 5V', led_index: 1, stock_physique: 15, stock_disponible: 15, min_threshold: 5 },
  { id: 3, name: 'Moteur Servo SG90', led_index: 2, stock_physique: 30, stock_disponible: 30, min_threshold: 5 },
  { id: 4, name: 'Decor Plastic', led_index: 3, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 5, name: 'Digital 10x38 DC', led_index: 4, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 6, name: 'Green LED', led_index: 5, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 7, name: 'Industry 4.0 3D Printed', led_index: 6, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 8, name: 'Led', led_index: 7, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 9, name: 'Plastic 1', led_index: 8, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 10, name: 'Plastic 2', led_index: 9, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 11, name: 'Plastic 3', led_index: 10, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 12, name: 'Red Button', led_index: 11, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 13, name: 'RT 18-38X', led_index: 12, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 14, name: 'SFR', led_index: 13, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 15, name: 'Small 3D Printed Item', led_index: 14, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
  { id: 16, name: 'Tick Time Button', led_index: 15, stock_physique: 20, stock_disponible: 20, min_threshold: 5 },
];

const mapProduct = (row) => row ? {
  ...row,
  isActive: true,
  locationCode: `BAY-${row.led_index < 8 ? '01' : '02'} (LED ${row.led_index})`,
  led_id: `LED-${row.led_index}`,
  sku: `SKU-${String(row.id).padStart(3, '0')}`,
  rfidTagId: null,
} : null;

export const productsRepository = {
  findAll: async ({ page = 1, limit = 20, offset = 0, search = '' }) => {
    try {
      const values = [];
      let where = '';
      if (search) {
        where = 'WHERE name LIKE ?';
        values.push(`%${search}%`);
      }
      const [[countRow], [rows]] = await Promise.all([
        database.query(`SELECT COUNT(*) AS count FROM products ${where}`, values),
        database.query(`SELECT * FROM products ${where} ORDER BY id LIMIT ? OFFSET ?`, [...values, limit, offset]),
      ]);
      return { rows: rows.map(mapProduct), count: countRow[0].count };
    } catch (err) {
      if (!isDbDown(err)) throw err;
      let list = [...fallbackProducts];
      if (search) list = list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
      return { rows: list.slice(offset, offset + limit).map(mapProduct), count: list.length };
    }
  },

  findById: async (id) => {
    try {
      const [rows] = await database.query('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
      return mapProduct(rows[0]);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      return mapProduct(fallbackProducts.find((p) => String(p.id) === String(id)));
    }
  },

  findBySku: async () => null,
  findByRfidTag: async () => null,
  hasInventoryRecords: async () => true,

  create: async (data) => {
    try {
      const [result] = await database.query(
        'INSERT INTO products (name, led_index, stock_physique, stock_disponible, min_threshold) VALUES (?, ?, ?, ?, ?)',
        [data.name, data.led_index ?? 0, data.stock_physique ?? data.stock ?? 0, data.stock_disponible ?? data.stock ?? 0, data.min_threshold ?? 5],
      );
      return productsRepository.findById(result.insertId);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const created = {
        id: fallbackProducts.length + 1,
        name: data.name,
        led_index: data.led_index ?? 0,
        stock_physique: data.stock_physique ?? data.stock ?? 0,
        stock_disponible: data.stock_disponible ?? data.stock ?? 0,
        min_threshold: data.min_threshold ?? 5,
      };
      fallbackProducts.push(created);
      return mapProduct(created);
    }
  },

  update: async (id, data) => {
    const allowed = ['name', 'led_index', 'stock_physique', 'stock_disponible', 'min_threshold'];
    const entries = Object.entries(data).filter(([key]) => allowed.includes(key));
    try {
      if (entries.length) {
        const assignments = entries.map(([key]) => `${key} = ?`).join(', ');
        await database.query(`UPDATE products SET ${assignments} WHERE id = ?`, [...entries.map(([, value]) => value), id]);
      }
      return productsRepository.findById(id);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const prod = fallbackProducts.find((p) => String(p.id) === String(id));
      if (prod) {
        for (const [k, v] of entries) prod[k] = v;
      }
      return mapProduct(prod);
    }
  },

  softDelete: async () => null,
  updateRfidTag: async (id) => productsRepository.findById(id),
};
