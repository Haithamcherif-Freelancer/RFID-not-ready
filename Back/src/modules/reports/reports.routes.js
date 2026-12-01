import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as reportsController from './reports.controller.js';
import { dateRangeRules, exportRules } from './reports.validator.js';

const router = Router();

router.get('/dashboard-summary',   authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), reportsController.getDashboardSummary);
router.get('/orders',              authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(dateRangeRules), reportsController.getOrderStats);
router.get('/picking-performance', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(dateRangeRules), reportsController.getPickingPerformance);
router.get('/stock',               authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), reportsController.getStockReport);
router.get('/export',              authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(exportRules), reportsController.exportData);
router.get('/analytics',           authenticate, authorize(['ADMIN', 'CHEF', 'MANAGER']), reportsController.getAnalytics);

export { router as reportsRouter };
