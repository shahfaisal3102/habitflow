import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import { validateRequest } from '../../middleware/validateRequest';
import * as remindersController from './reminders.controller';
import { createReminderSchema, updateReminderSchema } from './reminders.schema';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /reminders:
 *   get:
 *     tags: [Reminders]
 *     summary: List user habit reminders
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Reminders retrieved }
 */
router.get('/', remindersController.listReminders);

/**
 * @openapi
 * /reminders:
 *   post:
 *     tags: [Reminders]
 *     summary: Create a scheduled reminder
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Reminder created }
 */
router.post('/', validateRequest(createReminderSchema), remindersController.createReminder);
router.patch('/:id', validateRequest(updateReminderSchema), remindersController.updateReminder);
router.delete('/:id', remindersController.deleteReminder);

export default router;
