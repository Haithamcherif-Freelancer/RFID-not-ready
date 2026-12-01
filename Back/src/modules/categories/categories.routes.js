import { Router } from 'express';
import { param } from 'express-validator';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as categoriesController from './categories.controller.js';
import {
  createCategoryRules,
  updateCategoryRules,
  listCategoriesRules,
} from './categories.validator.js';

const router = Router();

/** GET /categories — readable by all authenticated roles */
router.get(
  '/',
  authenticate,
  authorize(['ADMIN', 'MANAGER', 'WORKER']),
  validate(listCategoriesRules),
  categoriesController.list,
);

/** POST /categories — ADMIN and MANAGER only */
router.post(
  '/',
  authenticate,
  authorize(['ADMIN', 'MANAGER']),
  validate(createCategoryRules),
  categoriesController.create,
);

/** GET /categories/:id — readable by all authenticated roles */
router.get(
  '/:id',
  authenticate,
  authorize(['ADMIN', 'MANAGER', 'WORKER']),
  validate([param('id').isUUID(4).withMessage('Invalid category ID')]),
  categoriesController.getById,
);

/** PUT /categories/:id — ADMIN and MANAGER only */
router.put(
  '/:id',
  authenticate,
  authorize(['ADMIN', 'MANAGER']),
  validate(updateCategoryRules),
  categoriesController.update,
);

/** DELETE /categories/:id — ADMIN and MANAGER only */
router.delete(
  '/:id',
  authenticate,
  authorize(['ADMIN', 'MANAGER']),
  validate([param('id').isUUID(4).withMessage('Invalid category ID')]),
  categoriesController.remove,
);

export { router as categoriesRouter };
