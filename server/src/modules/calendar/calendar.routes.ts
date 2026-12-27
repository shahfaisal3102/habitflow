import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import * as calendarController from './calendar.controller';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /calendar/month:
 *   get:
 *     tags: [Calendar]
 *     summary: Get daily habit completion breakdown for a month
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: year
 *         schema: { type: integer }
 *       - in: query
 *         name: month
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Monthly calendar retrieved }
 */
router.get('/month', calendarController.getMonth);

/**
 * @openapi
 * /calendar/year:
 *   get:
 *     tags: [Calendar]
 *     summary: Get yearly activity heatmap
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: year
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Yearly heatmap retrieved }
 */
router.get('/year', calendarController.getYear);

export default router;
