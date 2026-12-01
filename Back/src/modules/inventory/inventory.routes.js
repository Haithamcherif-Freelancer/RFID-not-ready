import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as inventoryController from './inventory.controller.js';
import {
  listInventoryRules,
  adjustStockRules,
} from './inventory.validator.js';
import { param, query } from 'express-validator';

const router = Router();
const idParamRule = [param('id').isUUID(4).withMessage('Invalid inventory item ID')];
const movementsQueryRules = [
  param('id').isUUID(4).withMessage('Invalid inventory item ID'),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

router.get('/', authenticate, authorize(['ADMIN', 'MANAGER']), validate(listInventoryRules), inventoryController.list);
router.get('/low-stock', authenticate, authorize(['ADMIN', 'MANAGER']), inventoryController.getLowStock);
router.get('/:id', authenticate, authorize(['ADMIN', 'MANAGER']), validate(idParamRule), inventoryController.getById);
router.put('/:id/adjust', authenticate, authorize(['ADMIN', 'MANAGER']), validate(adjustStockRules), inventoryController.adjustStock);
router.get('/:id/movements', authenticate, authorize(['ADMIN', 'MANAGER']), validate(movementsQueryRules), inventoryController.getMovements);

export { router as inventoryRouter };
