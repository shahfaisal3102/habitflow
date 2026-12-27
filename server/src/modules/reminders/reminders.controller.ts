import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { remindersService } from './reminders.service';

export const listReminders = asyncHandler(async (req: Request, res: Response) => {
  const reminders = await remindersService.list(req.user!.id);
  return ApiResponse.success(res, reminders, 'Reminders retrieved successfully');
});

export const createReminder = asyncHandler(async (req: Request, res: Response) => {
  const reminder = await remindersService.create(req.user!.id, req.body);
  return ApiResponse.created(res, reminder, 'Reminder created successfully');
});

export const updateReminder = asyncHandler(async (req: Request, res: Response) => {
  const reminder = await remindersService.update(req.user!.id, String(req.params.id), req.body);
  return ApiResponse.success(res, reminder, 'Reminder updated successfully');
});

export const deleteReminder = asyncHandler(async (req: Request, res: Response) => {
  await remindersService.remove(req.user!.id, String(req.params.id));
  return ApiResponse.success(res, null, 'Reminder deleted successfully');
});
