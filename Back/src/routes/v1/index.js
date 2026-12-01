import { Router } from 'express';

// Module routers — imported as they are written
import { authRouter }           from '../../modules/auth/auth.routes.js';
import { usersRouter }          from '../../modules/users/users.routes.js';
import { workersRouter }        from '../../modules/workers/workers.routes.js';
import { warehousesRouter }     from '../../modules/warehouses/warehouses.routes.js';
import { inventoryRouter }      from '../../modules/inventory/inventory.routes.js';
import { productsRouter }       from '../../modules/products/products.routes.js';
import { categoriesRouter }     from '../../modules/categories/categories.routes.js';
import { ordersRouter }         from '../../modules/orders/orders.routes.js';
import { pickingRouter }        from '../../modules/picking/picking.routes.js';
import { stockMovementsRouter } from '../../modules/stock-movements/stockMovements.routes.js';
import { logsRouter }           from '../../modules/logs/logs.routes.js';
import { notificationsRouter }  from '../../modules/notifications/notifications.routes.js';
import { reportsRouter }        from '../../modules/reports/reports.routes.js';
import { settingsRouter }       from '../../modules/settings/settings.routes.js';
import { nfcRouter }            from '../../modules/nfc/nfc.routes.js';

const v1Router = Router();

// ── Root v1 info endpoint ─────────────────────────────────────
v1Router.get('/', (_req, res) => {
  res.json({
    service: 'Smart Warehouse Management System API',
    version: 'v1',
    status: 'online',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      workers: '/api/v1/workers',
      warehouses: '/api/v1/warehouses',
      inventory: '/api/v1/inventory',
      products: '/api/v1/products',
      categories: '/api/v1/categories',
      orders: '/api/v1/orders',
      picking: '/api/v1/picking',
      stockMovements: '/api/v1/stock-movements',
      logs: '/api/v1/logs',
      notifications: '/api/v1/notifications',
      reports: '/api/v1/reports',
      settings: '/api/v1/settings',
      nfc: '/api/v1/nfc',
    },
  });
});

// ── API v1 Route Registrations ────────────────────────────────
v1Router.use('/auth',            authRouter);
v1Router.use('/users',           usersRouter);
v1Router.use('/workers',         workersRouter);
v1Router.use('/warehouses',      warehousesRouter);
v1Router.use('/inventory',       inventoryRouter);
v1Router.use('/products',        productsRouter);
v1Router.use('/categories',      categoriesRouter);
v1Router.use('/orders',          ordersRouter);
v1Router.use('/picking',         pickingRouter);
v1Router.use('/stock-movements', stockMovementsRouter);
v1Router.use('/logs',            logsRouter);
v1Router.use('/notifications',   notificationsRouter);
v1Router.use('/reports',         reportsRouter);
v1Router.use('/settings',        settingsRouter);
v1Router.use('/nfc',             nfcRouter);

export { v1Router };
