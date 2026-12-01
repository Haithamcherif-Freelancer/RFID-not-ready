import { ordersRepository } from '../orders/orders.repository.js';
import { inventoryRepository } from '../inventory/inventory.repository.js';
import { pickingRepository } from '../picking/picking.repository.js';
import { nfcRepository } from '../nfc/nfc.repository.js';
import { logger } from '../../utils/logger.js';

export const reportsService = {
  getDashboardSummary: async () => {
    let totalOrders = 0;
    let pendingOrders = 0;
    let activePickingSessions = 0;
    let lowStockItems = 0;
    let todayCompletions = 0;

    try { totalOrders = await ordersRepository.count(); } catch (e) { /* stub fallback */ }
    try { pendingOrders = await ordersRepository.countByStatus('PENDING'); } catch (e) { /* stub fallback */ }
    try { activePickingSessions = await pickingRepository.countActive(); } catch (e) { /* stub fallback */ }
    try { lowStockItems = await inventoryRepository.countLowStock(); } catch (e) { /* stub fallback */ }
    try { todayCompletions = await ordersRepository.countTodayCompletions(); } catch (e) { /* stub fallback */ }

    return {
      totalOrders,
      pendingOrders,
      activePickingSessions,
      lowStockItems,
      todayCompletions,
    };
  },

  getOrderStats: async ({ startDate, endDate }) => {
    return {
      period: { startDate, endDate },
      byStatus: {
        PENDING: 0,
        CONFIRMED: 0,
        IN_PICKING: 0,
        COMPLETED: 0,
        CANCELLED: 0,
      },
      completionRate: 0,
      note: 'Wire Ahmed\'s DB query in ordersRepository to populate historical order metrics',
    };
  },

  getPickingPerformance: async ({ startDate, endDate }) => {
    return {
      period: { startDate, endDate },
      averageSessionDurationMinutes: 0,
      workerStats: [],
      note: 'Wire Ahmed\'s DB query in pickingRepository to populate worker picking performance metrics',
    };
  },

  getStockReport: async () => {
    let lowStockList = [];
    try {
      lowStockList = await inventoryRepository.findLowStock(10);
    } catch (e) {
      /* stub fallback */
    }

    return {
      lowStockCount: lowStockList.length,
      lowStockItems: lowStockList,
      note: 'Wire Ahmed\'s DB query in inventoryRepository to populate stock turnover analytics',
    };
  },

  exportData: async (type, format, { startDate, endDate }) => {
    // Returns array of flat objects for CSV conversion
    return [
      {
        exportType: type,
        exportedAt: new Date().toISOString(),
        status: 'Awaiting Ahmed DB integration',
      },
    ];
  },

  // ── Admin analytics ─────────────────────────────────────────────────────────
  getAnalytics: async () => {
    const attendanceLogs = nfcRepository.getAttendanceLogs({ limit: 500 });
    const auditLogs      = nfcRepository.getAuditLogs({ limit: 500 });

    // Most requested products (from order items)
    let allOrders = [];
    try {
      const { rows } = await ordersRepository.findAll({ page: 1, limit: 500, offset: 0 });
      allOrders = rows;
    } catch (e) { /* stub fallback */ }

    const productCount = {};
    for (const order of allOrders) {
      for (const item of (order.lines || [])) {
        const key = item.productName || String(item.product_id) || 'Unknown';
        productCount[key] = (productCount[key] || 0) + (item.quantity || 1);
      }
    }
    const topProducts = Object.entries(productCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, qty]) => ({ name, qty }));

    // Worker stats from audit logs
    const workerStarts = {};
    const workerCompletes = {};
    for (const log of auditLogs) {
      if (log.action === 'ORDER_STARTED')    workerStarts[log.actor_id]    = (workerStarts[log.actor_id] || 0) + 1;
      if (log.action === 'ORDER_COMPLETED')  workerCompletes[log.actor_id] = (workerCompletes[log.actor_id] || 0) + 1;
    }

    return {
      topProducts,
      attendanceSummary: {
        todayCheckIns:  attendanceLogs.filter((l) => l.type === 'check_in').length,
        todayCheckOuts: attendanceLogs.filter((l) => l.type === 'check_out').length,
      },
      workerActivity: Object.keys({ ...workerStarts, ...workerCompletes }).map((id) => ({
        workerId:         id,
        ordersStarted:    workerStarts[id] || 0,
        ordersCompleted:  workerCompletes[id] || 0,
      })),
      auditLogCount: auditLogs.length,
    };
  },
};
