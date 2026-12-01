import { apiClient } from '../api/client.js';
import * as mock from '../data/mockData.js';

/**
 * Service Layer for AH WareHouse
 * Connects to the Express REST API when live, or serves high-fidelity mock data
 */
export const warehouseService = {
  // ── Dashboard Overview ──
  getDashboardStats: async () => {
    try {
      const res = await apiClient.get('/reports/dashboard-summary');
      return res.data.data;
    } catch {
      return {
        kpis: mock.MOCK_KPIS,
        ordersChart: mock.MOCK_ORDERS_CHART,
        stockMovementChart: mock.MOCK_STOCK_MOVEMENT_CHART,
        statusDistribution: mock.MOCK_ORDER_STATUS_DISTRIBUTION,
        recentOrders: mock.MOCK_ORDERS.slice(0, 4),
        recentActivity: mock.MOCK_ACTIVITY_LOGS.slice(0, 4),
        warehouses: mock.MOCK_WAREHOUSES,
      };
    }
  },

  // ── Products & Stock ──
  getProducts: async () => {
    try {
      const res = await apiClient.get('/products?limit=100');
      return res.data.data;
    } catch {
      return mock.MOCK_PRODUCTS;
    }
  },

  updateProductStock: async (productId, { stock_physique, stock_disponible, min_threshold, led_index }) => {
    try {
      const res = await apiClient.put(`/products/${productId}`, {
        stock_physique,
        stock_disponible,
        min_threshold,
        led_index,
      });
      return res.data.data;
    } catch {
      // Local fallback for offline mode
      const found = mock.MOCK_PRODUCTS.find((p) => String(p.id) === String(productId));
      if (found) {
        if (stock_physique !== undefined) found.stockPhysique = stock_physique;
        if (stock_disponible !== undefined) found.stockDisponible = stock_disponible;
      }
      return found;
    }
  },

  restockProduct: async (productId, quantityToAdd) => {
    try {
      const current = await apiClient.get(`/products/${productId}`);
      const prod = current.data.data;
      const res = await apiClient.put(`/products/${productId}`, {
        stock_physique: (prod.stock_physique || 0) + quantityToAdd,
        stock_disponible: (prod.stock_disponible || 0) + quantityToAdd,
      });
      return res.data.data;
    } catch {
      const found = mock.MOCK_PRODUCTS.find((p) => String(p.id) === String(productId));
      if (found) {
        found.stockPhysique = (found.stockPhysique || 0) + quantityToAdd;
        found.stockDisponible = (found.stockDisponible || 0) + quantityToAdd;
      }
      return found;
    }
  },

  // ── Orders ──
  getOrders: async () => {
    try {
      const res = await apiClient.get('/orders?limit=100');
      return res.data.data;
    } catch {
      return mock.MOCK_ORDERS;
    }
  },

  createOrder: async (orderPayload) => {
    try {
      const res = await apiClient.post('/orders', orderPayload);
      return res.data.data;
    } catch {
      const newOrder = {
        id: `ORD-${Date.now()}`,
        ...orderPayload,
        status: 'PENDING',
        created_at: new Date().toISOString(),
      };
      mock.MOCK_ORDERS.unshift(newOrder);
      return newOrder;
    }
  },

  updateOrderStatus: async (orderId, status) => {
    try {
      const res = await apiClient.put(`/orders/${orderId}/status`, { status });
      return res.data.data;
    } catch {
      const found = mock.MOCK_ORDERS.find((o) => String(o.id) === String(orderId));
      if (found) found.status = status;
      return found;
    }
  },

  // ── Picking ──
  getPickingSessions: async () => {
    try {
      const res = await apiClient.get('/picking');
      return res.data.data;
    } catch {
      return mock.MOCK_PICKING_SESSIONS;
    }
  },

  // ── Warehouses & Exit Zones ──
  getWarehouses: async () => {
    try {
      const res = await apiClient.get('/warehouses');
      return res.data.data;
    } catch {
      return mock.MOCK_WAREHOUSES;
    }
  },

  getExitZones: async () => {
    try {
      const res = await apiClient.get('/warehouses/wh-ah/zones');
      return res.data.data;
    } catch {
      return mock.MOCK_EXIT_ZONES;
    }
  },

  createExitZone: async (zoneData) => {
    try {
      const res = await apiClient.post('/warehouses/wh-ah/zones', {
        name: zoneData.name,
        nfc_tag_uid: zoneData.nfc_tag_uid,
      });
      return res.data.data;
    } catch {
      const created = {
        id: mock.MOCK_EXIT_ZONES.length + 1,
        zone_name: zoneData.name,
        nfc_tag_uid: zoneData.nfc_tag_uid,
        activeOrders: 0,
      };
      mock.MOCK_EXIT_ZONES.push(created);
      return created;
    }
  },

  // ── Workers & Monitoring ──
  getWorkers: async () => {
    try {
      const res = await apiClient.get('/users?role=worker');
      const users = res.data.data;
      // Fetch active orders to calculate active_orders_count per worker
      let activeCounts = {};
      try {
        const ordRes = await apiClient.get('/orders?limit=100');
        for (const ord of ordRes.data.data) {
          if (ord.worker_id && (ord.status === 'PENDING' || ord.status === 'IN_PICKING' || ord.status === 0 || ord.status === 1)) {
            activeCounts[ord.worker_id] = (activeCounts[ord.worker_id] || 0) + 1;
          }
        }
      } catch { /* ignore */ }

      return users.map((u) => ({
        ...u,
        nfc_uid: u.nfc_card_uid || u.nfc_uid || 'NFC-UNASSIGNED',
        active_orders_count: activeCounts[u.id] || 0,
        isPresent: u.is_present === 1 || u.is_present === true,
      }));
    } catch {
      return mock.MOCK_WORKERS;
    }
  },

  getAllUsers: async () => {
    try {
      const res = await apiClient.get('/users?limit=100');
      return res.data.data;
    } catch {
      return [
        { id: 1, name: 'Admin AH', email: 'admin@ah.tn', role: 'admin', nfc_card_uid: null, is_present: 1 },
        { id: 2, name: 'Chef Magasin', email: 'chef@ah.tn', role: 'chef', nfc_card_uid: null, is_present: 1 },
        { id: 3, name: 'Worker Ahmed', email: 'worker1@ah.tn', role: 'worker', nfc_card_uid: 'A1:B2:C3:D4', is_present: 0 },
        { id: 4, name: 'Worker Sami', email: 'worker2@ah.tn', role: 'worker', nfc_card_uid: 'E5:F6:07:18', is_present: 0 },
      ];
    }
  },

  createUser: async (userData) => {
    const res = await apiClient.post('/users', userData);
    return res.data.data;
  },

  updateUser: async (id, userData) => {
    const res = await apiClient.put(`/users/${id}`, userData);
    return res.data.data;
  },

  // ── Attendance & Audit Logs (NFC) ──
  getAttendanceLogs: async () => {
    try {
      const res = await apiClient.get('/nfc/attendance');
      return res.data.data;
    } catch {
      return [
        { id: 'att-1', user_id: '3', user_name: 'Worker Ahmed', type: 'check_in', nfc_uid: 'A1:B2:C3:D4', timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: 'att-2', user_id: '4', user_name: 'Worker Sami', type: 'check_in', nfc_uid: 'E5:F6:07:18', timestamp: new Date(Date.now() - 7200000).toISOString() },
      ];
    }
  },

  getAuditLogs: async (search = '') => {
    try {
      const res = await apiClient.get(`/nfc/audit${search ? `?search=${encodeURIComponent(search)}` : ''}`);
      return res.data.data;
    } catch {
      return [
        { id: 'log-1', actor_id: '1', actor_role: 'admin', action: 'SYSTEM_BOOT', target_id: 'SYS', details: 'System initialization', timestamp: new Date(Date.now() - 14400000).toISOString() },
        { id: 'log-2', actor_id: '3', actor_role: 'worker', action: 'WORKER_CHECK_IN', target_id: '3', details: 'NFC: A1:B2:C3:D4', timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: 'log-3', actor_id: '3', actor_role: 'worker', action: 'ORDER_STARTED', target_id: 'ORD-1', details: 'Picking started', timestamp: new Date(Date.now() - 1800000).toISOString() },
      ];
    }
  },

  getAdminAnalytics: async () => {
    try {
      const res = await apiClient.get('/reports/analytics');
      return res.data.data;
    } catch {
      return {
        topProducts: [
          { name: 'Decor Plastic', qty: 45 },
          { name: 'Green LED', qty: 38 },
          { name: 'Tick Time Button', qty: 29 },
          { name: 'Capteur Temperature', qty: 22 },
        ],
        attendanceSummary: { todayCheckIns: 4, todayCheckOuts: 1 },
        workerActivity: [
          { workerId: '3', ordersStarted: 8, ordersCompleted: 7 },
          { workerId: '4', ordersStarted: 5, ordersCompleted: 5 },
        ],
        auditLogCount: 24,
      };
    }
  },

  // ── NFC Simulator Actions ──
  simulateWorkerBadgeScan: async (userId) => {
    const res = await apiClient.post(`/nfc/simulate/worker/${userId}`);
    return res.data.data;
  },

  simulateZoneNfcScan: async (zoneNfcUid, orderId) => {
    const res = await apiClient.post('/nfc/simulate/zone', { zone_nfc_uid: zoneNfcUid, order_id: orderId });
    return res.data.data;
  },

  // ── Stock Movements ──
  getStockMovements: async () => {
    try {
      const res = await apiClient.get('/stock-movements');
      return res.data.data;
    } catch {
      return mock.MOCK_STOCK_MOVEMENTS;
    }
  },

  // ── Activity Logs ──
  getActivityLogs: async () => {
    try {
      const res = await apiClient.get('/logs');
      return res.data.data;
    } catch {
      return mock.MOCK_ACTIVITY_LOGS;
    }
  },
};

