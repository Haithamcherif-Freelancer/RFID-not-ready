import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as productsController from './products.controller.js';
import {
  createProductRules,
  updateProductRules,
  listProductsRules,
  assignRfidRules,
} from './products.validator.js';
import { param } from 'express-validator';

const router = Router();
const idParamRule = [param('id').isUUID(4).withMessage('Invalid product ID')];

router.get('/', authenticate, validate(listProductsRules), productsController.list);
router.post('/', authenticate, authorize(['ADMIN', 'MANAGER']), validate(createProductRules), productsController.create);
router.get('/:id', authenticate, validate(idParamRule), productsController.getById);
router.put('/:id', authenticate, authorize(['ADMIN', 'MANAGER']), validate(updateProductRules), productsController.update);
router.delete('/:id', authenticate, authorize(['ADMIN', 'MANAGER']), validate(idParamRule), productsController.remove);
router.put('/:id/rfid-tag', authenticate, authorize(['ADMIN', 'MANAGER']), validate(assignRfidRules), productsController.assignRfidTag);

export { router as productsRouter };
