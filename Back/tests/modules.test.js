import test from 'node:test';
import assert from 'node:assert/strict';

import { authRouter } from '../src/modules/auth/auth.routes.js';
import { usersRouter } from '../src/modules/users/users.routes.js';
import { workersRouter } from '../src/modules/workers/workers.routes.js';
import { warehousesRouter } from '../src/modules/warehouses/warehouses.routes.js';
import { inventoryRouter } from '../src/modules/inventory/inventory.routes.js';
import { productsRouter } from '../src/modules/products/products.routes.js';
import { categoriesRouter } from '../src/modules/categories/categories.routes.js';
import { ordersRouter } from '../src/modules/orders/orders.routes.js';
import { pickingRouter } from '../src/modules/picking/picking.routes.js';
import { stockMovementsRouter } from '../src/modules/stock-movements/stockMovements.routes.js';
import { logsRouter } from '../src/modules/logs/logs.routes.js';
import { notificationsRouter } from '../src/modules/notifications/notifications.routes.js';
import { reportsRouter } from '../src/modules/reports/reports.routes.js';
import { settingsRouter } from '../src/modules/settings/settings.routes.js';
import { v1Router } from '../src/routes/v1/index.js';

test('All 14 module routers exist and are Express Router instances', () => {
  const routers = [
    { name: 'auth', router: authRouter },
    { name: 'users', router: usersRouter },
    { name: 'workers', router: workersRouter },
    { name: 'warehouses', router: warehousesRouter },
    { name: 'inventory', router: inventoryRouter },
    { name: 'products', router: productsRouter },
    { name: 'categories', router: categoriesRouter },
    { name: 'orders', router: ordersRouter },
    { name: 'picking', router: pickingRouter },
    { name: 'stock-movements', router: stockMovementsRouter },
    { name: 'logs', router: logsRouter },
    { name: 'notifications', router: notificationsRouter },
    { name: 'reports', router: reportsRouter },
    { name: 'settings', router: settingsRouter },
  ];

  for (const { name, router } of routers) {
    assert.equal(typeof router, 'function', `Router for ${name} must be an Express router function`);
    assert.ok(router.stack && router.stack.length > 0, `Router for ${name} must have route stack`);
  }
});

test('v1Router aggregates all module routers', () => {
  assert.equal(typeof v1Router, 'function');
  assert.ok(v1Router.stack.length >= 14, 'v1Router should mount all 14 module routers plus info endpoint');
});
