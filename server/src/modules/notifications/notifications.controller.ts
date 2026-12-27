import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { notificationsService } from './notifications.service';

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const data = await notificationsService.list(req.user!.id);
  return ApiResponse.success(res, data, 'Notifications retrieved successfully');
});

export const markRead = asyncHandler(async (req: Request, res: Response) => {
  const notification = await notificationsService.markRead(req.user!.id, String(req.params.id));
  return ApiResponse.success(res, notification, 'Notification marked as read');
});

export const markAllRead = asyncHandler(async (req: Request, res: Response) => {
  await notificationsService.markAllRead(req.user!.id);
  return ApiResponse.success(res, null, 'All notifications marked as read');
});
