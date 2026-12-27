import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { dashboardService } from './dashboard.service';

export const getSummary = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getSummary(req.user!.id);
  return ApiResponse.success(res, data, 'Dashboard summary retrieved successfully');
});

export const getToday = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getTodayHabits(req.user!.id);
  return ApiResponse.success(res, data, "Today's habits retrieved successfully");
});

export const getWeekly = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getWeeklyProgress(req.user!.id);
  return ApiResponse.success(res, data, 'Weekly progress retrieved successfully');
});
