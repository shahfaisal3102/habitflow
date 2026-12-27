import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import { validateRequest } from '../../middleware/validateRequest';
import * as checkinsController from './checkins.controller';
import { createCheckinSchema, updateCheckinSchema } from './checkins.schema';

const router = Router();

/**
 * @openapi
 * /habits/{id}/check-ins:
 *   post:
 *     tags: [Check-ins]
 *     summary: Record a habit check-in for a scheduled date
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       201: { description: Check-in recorded }
 *       409: { description: Duplicate check-in for scheduled date }
 */
router.post(
  '/habits/:id/check-ins',
  authenticate,
  validateRequest(createCheckinSchema),
  checkinsController.createCheckin
);

/**
 * @openapi
 * /habits/{id}/check-ins:
 *   get:
 *     tags: [Check-ins]
 *     summary: Get check-in history for a habit
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Check-in history retrieved }
 */
router.get('/habits/:id/check-ins', authenticate, checkinsController.listHabitCheckins);

/**
 * @openapi
 * /check-ins/{id}:
 *   patch:
 *     tags: [Check-ins]
 *     summary: Update check-in progress, notes, mood, or energy
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Check-in updated }
 */
router.patch(
  '/check-ins/:id',
  authenticate,
  validateRequest(updateCheckinSchema),
  checkinsController.updateCheckin
);

/**
 * @openapi
 * /check-ins/{id}:
 *   delete:
 *     tags: [Check-ins]
 *     summary: Undo/delete a check-in and recalculate streak
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Check-in deleted }
 */
router.delete('/check-ins/:id', authenticate, checkinsController.deleteCheckin);

export default router;
