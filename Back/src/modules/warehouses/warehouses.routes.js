import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as warehousesController from './warehouses.controller.js';
import {
  createWarehouseRules,
  updateWarehouseRules,
  listWarehousesRules,
  createZoneRules,
  createLocationRules,
} from './warehouses.validator.js';
import { param } from 'express-validator';

const router = Router();
const idParamRule = [param('id').isUUID(4).withMessage('Invalid warehouse ID')];

router.get('/', authenticate, validate(listWarehousesRules), warehousesController.list);
router.post('/', authenticate, authorize(['ADMIN', 'MANAGER']), validate(createWarehouseRules), warehousesController.create);
router.get('/:id', authenticate, validate(idParamRule), warehousesController.getById);
router.put('/:id', authenticate, authorize(['ADMIN', 'MANAGER']), validate(updateWarehouseRules), warehousesController.update);
router.delete('/:id', authenticate, authorize(['ADMIN']), validate(idParamRule), warehousesController.remove);

router.get('/:id/zones', authenticate, validate(idParamRule), warehousesController.getZones);
router.post('/:id/zones', authenticate, authorize(['ADMIN', 'MANAGER']), validate(createZoneRules), warehousesController.createZone);
router.get('/:id/locations', authenticate, validate(idParamRule), warehousesController.getLocations);
router.post('/locations', authenticate, authorize(['ADMIN', 'MANAGER']), validate(createLocationRules), warehousesController.createLocation);

export { router as warehousesRouter };
