import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware';
import { validateRequest } from '../../middleware/validateRequest';
import * as usersController from './users.controller';
import { changePasswordSchema, updateProfileSchema, updateSettingsSchema } from './users.schema';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /users/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current authenticated user profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: User profile retrieved }
 */
router.get('/me', usersController.getMe);

/**
 * @openapi
 * /users/me:
 *   patch:
 *     tags: [Auth]
 *     summary: Update current user profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Profile updated }
 */
router.patch('/me', validateRequest(updateProfileSchema), usersController.updateMe);

/**
 * @openapi
 * /users/me/password:
 *   patch:
 *     tags: [Auth]
 *     summary: Change current user password
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Password updated }
 */
router.patch('/me/password', validateRequest(changePasswordSchema), usersController.changePassword);

/**
 * @openapi
 * /users/me/settings:
 *   get:
 *     tags: [Auth]
 *     summary: Get current user settings
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Settings retrieved }
 */
router.get('/me/settings', usersController.getSettings);

/**
 * @openapi
 * /users/me/settings:
 *   patch:
 *     tags: [Auth]
 *     summary: Update current user settings
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Settings updated }
 */
router.patch('/me/settings', validateRequest(updateSettingsSchema), usersController.updateSettings);

/**
 * @openapi
 * /users/me:
 *   delete:
 *     tags: [Auth]
 *     summary: Deactivate / soft-delete current user account
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Account deactivated }
 */
router.delete('/me', usersController.deleteMe);

export default router;
