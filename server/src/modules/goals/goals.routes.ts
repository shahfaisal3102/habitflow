import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import { validateRequest } from '../../middleware/validateRequest';
import * as goalsController from './goals.controller';
import { createGoalSchema, updateGoalSchema } from './goals.schema';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /goals:
 *   get:
 *     tags: [Goals]
 *     summary: List user goals with computed progress
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Goals retrieved }
 */
router.get('/', goalsController.listGoals);

/**
 * @openapi
 * /goals:
 *   post:
 *     tags: [Goals]
 *     summary: Create a personal goal or 7/30-day challenge
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Goal created }
 */
router.post('/', validateRequest(createGoalSchema), goalsController.createGoal);
router.patch('/:id', validateRequest(updateGoalSchema), goalsController.updateGoal);
router.delete('/:id', goalsController.deleteGoal);

export default router;
