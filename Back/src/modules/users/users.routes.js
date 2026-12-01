import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as usersController from './users.controller.js';
import {
  createUserRules,
  updateUserRules,
  listUsersRules,
  updateStatusRules,
  resetPasswordRules,
} from './users.validator.js';
import { param } from 'express-validator';

const router = Router();

const idParamRule = [param('id').isUUID(4).withMessage('Invalid user ID')];

router.get('/', authenticate, authorize(['ADMIN']), validate(listUsersRules), usersController.list);
router.post('/', authenticate, authorize(['ADMIN']), validate(createUserRules), usersController.create);
router.get('/:id', authenticate, authorize(['ADMIN']), validate(idParamRule), usersController.getById);
router.put('/:id', authenticate, authorize(['ADMIN']), validate(updateUserRules), usersController.update);
router.delete('/:id', authenticate, authorize(['ADMIN']), validate(idParamRule), usersController.remove);
router.put('/:id/status', authenticate, authorize(['ADMIN']), validate(updateStatusRules), usersController.updateStatus);
router.put('/:id/reset-password', authenticate, authorize(['ADMIN']), validate(resetPasswordRules), usersController.resetPassword);

export { router as usersRouter };
