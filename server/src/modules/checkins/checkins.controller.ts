import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { checkinsService } from './checkins.service';

export const createCheckin = asyncHandler(async (req: Request, res: Response) => {
  const result = await checkinsService.createCheckin(req.user!.id, String(req.params.id), req.body);
  return ApiResponse.created(res, result, 'Check-in recorded successfully');
});

export const listHabitCheckins = asyncHandler(async (req: Request, res: Response) => {
  const entries = await checkinsService.listCheckins(req.user!.id, String(req.params.id));
  return ApiResponse.success(res, entries, 'Check-in history retrieved successfully');
});

export const updateCheckin = asyncHandler(async (req: Request, res: Response) => {
  const result = await checkinsService.updateCheckin(req.user!.id, String(req.params.id), req.body);
  return ApiResponse.success(res, result, 'Check-in updated successfully');
});

export const deleteCheckin = asyncHandler(async (req: Request, res: Response) => {
  const result = await checkinsService.deleteCheckin(req.user!.id, String(req.params.id));
  return ApiResponse.success(res, result, 'Check-in undone successfully');
});
