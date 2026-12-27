import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import { validateRequest } from '../../middleware/validateRequest';
import * as categoriesController from './categories.controller';
import { createCategorySchema, updateCategorySchema } from './categories.schema';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /categories:
 *   get:
 *     tags: [Habits]
 *     summary: List default and user-created habit categories
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Categories retrieved }
 */
router.get('/', categoriesController.listCategories);

/**
 * @openapi
 * /categories:
 *   post:
 *     tags: [Habits]
 *     summary: Create a custom habit category
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Category created }
 */
router.post('/', validateRequest(createCategorySchema), categoriesController.createCategory);
router.patch('/:id', validateRequest(updateCategorySchema), categoriesController.updateCategory);
router.delete('/:id', categoriesController.deleteCategory);

export default router;
