import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as ordersController from './orders.controller.js';
import {
  createOrderRules,
  updateOrderRules,
  listOrdersRules,
  updateStatusRules,
} from './orders.validator.js';
import { param } from 'express-validator';

const router = Router();
// Orders use integer IDs from the DB (not UUIDs)
const idParamRule = [param('id').notEmpty().withMessage('Invalid order ID')];

router.get('/', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(listOrdersRules), ordersController.list);
router.post('/', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(createOrderRules), ordersController.create);
router.get('/:id', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(idParamRule), ordersController.getById);
router.put('/:id', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(updateOrderRules), ordersController.update);
router.delete('/:id', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(idParamRule), ordersController.cancel);

router.put('/:id/status', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(updateStatusRules), ordersController.updateStatus);
router.post('/:id/validate-stock', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(idParamRule), ordersController.validateStock);
router.post('/:id/reserve-stock', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(idParamRule), ordersController.reserveStock);
router.post('/:id/start-picking', authenticate, authorize(['ADMIN', 'MANAGER', 'CHEF']), validate(idParamRule), ordersController.startPicking);

// ── Worker order endpoints (all authenticated roles) ──────────────────────────
router.get('/my/assigned',       authenticate, ordersController.getMyOrders);
router.post('/:id/worker-start', authenticate, ordersController.workerStartOrder);
router.put('/:id/items/:lineId/done', authenticate, ordersController.markItemDone);
router.post('/:id/worker-complete',   authenticate, ordersController.workerCompleteOrder);

export { router as ordersRouter };
