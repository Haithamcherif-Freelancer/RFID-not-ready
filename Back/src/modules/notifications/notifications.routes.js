import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import * as notificationsController from './notifications.controller.js';
import { listNotificationsRules } from './notifications.validator.js';
import { param } from 'express-validator';

const router = Router();
const idParamRule = [param('id').isUUID(4).withMessage('Invalid notification ID')];

router.get('/', authenticate, validate(listNotificationsRules), notificationsController.list);
router.get('/unread-count', authenticate, notificationsController.getUnreadCount);
router.put('/read-all', authenticate, notificationsController.markAllRead);
router.put('/:id/read', authenticate, validate(idParamRule), notificationsController.markRead);

export { router as notificationsRouter };
