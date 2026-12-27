import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import * as notificationsController from './notifications.controller';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /notifications:
 *   get:
 *     tags: [Notifications]
 *     summary: List in-app notifications with unread count
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Notifications retrieved }
 */
router.get('/', notificationsController.listNotifications);

/**
 * @openapi
 * /notifications/{id}/read:
 *   patch:
 *     tags: [Notifications]
 *     summary: Mark a notification as read
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Notification marked as read }
 */
router.patch('/:id/read', notificationsController.markRead);

/**
 * @openapi
 * /notifications/read-all:
 *   patch:
 *     tags: [Notifications]
 *     summary: Mark all notifications as read
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: All notifications marked as read }
 */
router.patch('/read-all', notificationsController.markAllRead);

export default router;
