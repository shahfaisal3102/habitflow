import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import { validateRequest } from '../../middleware/validateRequest';
import * as habitsController from './habits.controller';
import { createHabitSchema, listHabitsQuerySchema, updateHabitSchema } from './habits.schema';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /habits:
 *   get:
 *     tags: [Habits]
 *     summary: List user habits with search, filter, sort, and pagination
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [ACTIVE, ARCHIVED, PAUSED, ALL] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Habits retrieved }
 */
router.get('/', validateRequest(listHabitsQuerySchema), habitsController.listHabits);

/**
 * @openapi
 * /habits:
 *   post:
 *     tags: [Habits]
 *     summary: Create a new habit with schedule and initial streak
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Habit created }
 */
router.post('/', validateRequest(createHabitSchema), habitsController.createHabit);

/**
 * @openapi
 * /habits/{id}:
 *   get:
 *     tags: [Habits]
 *     summary: Get habit details by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Habit retrieved }
 *       404: { description: Habit not found }
 */
router.get('/:id', habitsController.getHabit);

/**
 * @openapi
 * /habits/{id}:
 *   patch:
 *     tags: [Habits]
 *     summary: Update or archive a habit
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Habit updated }
 */
router.patch('/:id', validateRequest(updateHabitSchema), habitsController.updateHabit);

/**
 * @openapi
 * /habits/{id}:
 *   delete:
 *     tags: [Habits]
 *     summary: Soft delete a habit
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Habit deleted }
 */
router.delete('/:id', habitsController.deleteHabit);

export default router;
