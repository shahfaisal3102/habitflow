import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import * as achievementsController from './achievements.controller';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /achievements:
 *   get:
 *     tags: [Goals]
 *     summary: Get user achievement badges, challenges, and consistency score
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Achievements retrieved }
 */
router.get('/', achievementsController.listAchievements);

export default router;
