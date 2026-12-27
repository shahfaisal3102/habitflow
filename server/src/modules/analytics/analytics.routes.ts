import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import * as analyticsController from './analytics.controller';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /analytics/weekly:
 *   get:
 *     tags: [Analytics]
 *     summary: Get 7-day completion analytics
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Weekly analytics retrieved }
 */
router.get('/weekly', analyticsController.getWeekly);

/**
 * @openapi
 * /analytics/monthly:
 *   get:
 *     tags: [Analytics]
 *     summary: Get 30-day completion analytics
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Monthly analytics retrieved }
 */
router.get('/monthly', analyticsController.getMonthly);

/**
 * @openapi
 * /analytics/yearly:
 *   get:
 *     tags: [Analytics]
 *     summary: Get monthly breakdown for a year
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Yearly analytics retrieved }
 */
router.get('/yearly', analyticsController.getYearly);

/**
 * @openapi
 * /analytics/habits:
 *   get:
 *     tags: [Analytics]
 *     summary: Get habit comparison, best/least consistent habits, and category statistics
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Habit analytics retrieved }
 */
router.get('/habits', analyticsController.getHabits);

export default router;
