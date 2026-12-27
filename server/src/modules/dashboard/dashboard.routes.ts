import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import * as dashboardController from './dashboard.controller';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get dashboard top statistics, recent activity, reminders, and motivational quote
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Dashboard summary retrieved }
 */
router.get('/summary', dashboardController.getSummary);

/**
 * @openapi
 * /dashboard/today:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get habits scheduled for today with completion state
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Today habits retrieved }
 */
router.get('/today', dashboardController.getToday);

/**
 * @openapi
 * /dashboard/weekly:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get 7-day completion progress
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Weekly progress retrieved }
 */
router.get('/weekly', dashboardController.getWeekly);

export default router;
