import { database } from '../../config/database.js';

const isDbDown = (err) => ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST'].includes(err?.code);

const fallbackZones = [
  { id: 1, zone_name: 'Zone Sortie A - Usine Nord', nfc_tag_uid: 'TAG_ZONE_A' },
  { id: 2, zone_name: 'Zone Sortie B - Usine Sud', nfc_tag_uid: 'TAG_ZONE_B' },
];

const buildWarehouse = (zones) => ({
  id: 'wh-ah',
  name: 'AH Smart Warehouse Facility',
  code: 'WH-AH',
  address: 'AH Warehouse',
  capacity: 325,
  occupied: 325,
  occupancyRate: 100,
  status: 'ACTIVE',
  isActive: true,
  zones,
});

export const warehousesRepository = {
  findAll: async ({ page = 1, limit = 20, offset = 0, search = '', isActive }) => {
    let zoneRows = fallbackZones;
    try {
      const [rows] = await database.query('SELECT * FROM exit_zones ORDER BY id');
      zoneRows = rows;
    } catch (err) {
      if (!isDbDown(err)) throw err;
    }
    const zones = zoneRows.map((zone) => ({
      id: String(zone.id),
      name: zone.zone_name,
      code: `ZONE-${zone.id}`,
      locationsCount: 8,
      utilization: 50,
      nfc_tag_uid: zone.nfc_tag_uid,
    }));
    const warehouse = buildWarehouse(zones);
    if (search && !`${warehouse.name} ${warehouse.code}`.toLowerCase().includes(search.toLowerCase())) {
      return { rows: [], count: 0 };
    }
    return { rows: [warehouse], count: 1 };
  },

  findById: async (id) => {
    if (!['wh-ah', 'WH-AH'].includes(String(id))) return null;
    const { rows } = await warehousesRepository.findAll({});
    return rows[0] || null;
  },

  findZonesByWarehouse: async (warehouseId, opts) => {
    const wh = await warehousesRepository.findById(warehouseId);
    const zones = wh?.zones || [];
    return { rows: zones, count: zones.length };
  },

  findZoneById: async (zoneId) => {
    try {
      const [rows] = await database.query('SELECT * FROM exit_zones WHERE id = ? LIMIT 1', [zoneId]);
      return rows[0] ? { id: String(rows[0].id), name: rows[0].zone_name, code: `ZONE-${rows[0].id}`, nfc_tag_uid: rows[0].nfc_tag_uid } : null;
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const z = fallbackZones.find((item) => String(item.id) === String(zoneId));
      return z ? { id: String(z.id), name: z.zone_name, code: `ZONE-${z.id}`, nfc_tag_uid: z.nfc_tag_uid } : null;
    }
  },

  findZoneByCode: async (warehouseId, code) => {
    const wh = await warehousesRepository.findById(warehouseId);
    return wh?.zones?.find((z) => z.code === code) || null;
  },

  create: async () => null,

  update: async (id) => warehousesRepository.findById(id),

  createZone: async (warehouseId, zoneData) => {
    try {
      const [result] = await database.query(
        'INSERT INTO exit_zones (zone_name, nfc_tag_uid) VALUES (?, ?)',
        [zoneData.name || zoneData.zone_name, zoneData.nfc_tag_uid],
      );
      return warehousesRepository.findZoneById(result.insertId);
    } catch (err) {
      if (!isDbDown(err)) throw err;
      const created = {
        id: fallbackZones.length + 1,
        zone_name: zoneData.name || zoneData.zone_name,
        nfc_tag_uid: zoneData.nfc_tag_uid,
      };
      fallbackZones.push(created);
      return warehousesRepository.findZoneById(created.id);
    }
  },
};
