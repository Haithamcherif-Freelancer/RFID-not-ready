import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as settingsController from './settings.controller.js';
import { updateSettingsRules } from './settings.validator.js';

const router = Router();

router.get('/', authenticate, authorize(['ADMIN']), settingsController.getAll);
router.put('/', authenticate, authorize(['ADMIN']), validate(updateSettingsRules), settingsController.update);

export { router as settingsRouter };
