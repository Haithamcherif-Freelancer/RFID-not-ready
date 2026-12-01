import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as stockMovementsController from './stockMovements.controller.js';
import { listMovementsRules } from './stockMovements.validator.js';
import { param } from 'express-validator';

const router = Router();
const idParamRule = [param('id').isUUID(4).withMessage('Invalid stock movement ID')];

router.get('/', authenticate, authorize(['ADMIN', 'MANAGER']), validate(listMovementsRules), stockMovementsController.list);
router.get('/:id', authenticate, authorize(['ADMIN', 'MANAGER']), validate(idParamRule), stockMovementsController.getById);

export { router as stockMovementsRouter };
