import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as workersController from './workers.controller.js';
import {
  createWorkerRules,
  updateWorkerRules,
  listWorkersRules,
  updateStatusRules,
} from './workers.validator.js';
import { param, query } from 'express-validator';

const router = Router();

const idParamRule = [param('id').isUUID(4).withMessage('Worker ID must be a valid UUID v4')];
const pickingHistoryRules = [
  param('id').isUUID(4).withMessage('Worker ID must be a valid UUID v4'),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

router.get('/', authenticate, authorize(['ADMIN', 'MANAGER']), validate(listWorkersRules), workersController.list);
router.post('/', authenticate, authorize(['ADMIN', 'MANAGER']), validate(createWorkerRules), workersController.create);
router.get('/:id', authenticate, authorize(['ADMIN', 'MANAGER']), validate(idParamRule), workersController.getById);
router.put('/:id', authenticate, authorize(['ADMIN', 'MANAGER']), validate(updateWorkerRules), workersController.update);
router.delete('/:id', authenticate, authorize(['ADMIN']), validate(idParamRule), workersController.remove);
router.put('/:id/status', authenticate, authorize(['ADMIN', 'MANAGER']), validate(updateStatusRules), workersController.updateStatus);
router.get('/:id/picking-history', authenticate, authorize(['ADMIN', 'MANAGER']), validate(pickingHistoryRules), workersController.getPickingHistory);

export { router as workersRouter };
