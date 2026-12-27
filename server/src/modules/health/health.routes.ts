import { Router } from 'express';
import { getHealth } from './health.controller';

const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Check API health status
 *     description: Returns service health, uptime, and server timestamp.
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StandardResponse'
 *             example:
 *               success: true
 *               message: HabitFlow API is healthy
 *               data:
 *                 status: ok
 *                 service: habitflow-api
 *                 uptimeSeconds: 12
 *                 timestamp: '2026-12-27T15:51:00.000Z'
 *               meta: null
 */
router.get('/', getHealth);

export default router;
