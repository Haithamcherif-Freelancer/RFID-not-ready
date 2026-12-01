import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as pickingController from './picking.controller.js';
import {
  createSessionRules,
  assignWorkerRules,
  updateTaskRules,
  listPickingRules,
} from './picking.validator.js';
import { param } from 'express-validator';

const router = Router();
const idParamRule = [param('id').isUUID(4).withMessage('Invalid picking session ID')];

router.get('/', authenticate, authorize(['ADMIN', 'MANAGER']), validate(listPickingRules), pickingController.list);
router.get('/my-session', authenticate, pickingController.getMySession);
router.post('/', authenticate, authorize(['ADMIN', 'MANAGER']), validate(createSessionRules), pickingController.create);

router.get('/:id', authenticate, validate(idParamRule), pickingController.getById);
router.get('/:id/tasks', authenticate, validate(idParamRule), pickingController.getTasks);
router.put('/:id/tasks/:taskId', authenticate, validate(updateTaskRules), pickingController.updateTask);
router.put('/:id/assign', authenticate, authorize(['ADMIN', 'MANAGER']), validate(assignWorkerRules), pickingController.assignWorker);
router.put('/:id/complete', authenticate, validate(idParamRule), pickingController.complete);
router.put('/:id/abandon', authenticate, authorize(['ADMIN', 'MANAGER']), validate(idParamRule), pickingController.abandon);

export { router as pickingRouter };
