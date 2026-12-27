import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { analyticsService } from './analytics.service';

export const getWeekly = asyncHandler(async (req: Request, res: Response) => {
  const data = await analyticsService.getWeekly(req.user!.id);
  return ApiResponse.success(res, data, 'Weekly analytics retrieved successfully');
});

export const getMonthly = asyncHandler(async (req: Request, res: Response) => {
  const data = await analyticsService.getMonthly(req.user!.id);
  return ApiResponse.success(res, data, 'Monthly analytics retrieved successfully');
});

export const getYearly = asyncHandler(async (req: Request, res: Response) => {
  const year = req.query.year ? Number(req.query.year) : undefined;
  const data = await analyticsService.getYearly(req.user!.id, year);
  return ApiResponse.success(res, data, 'Yearly analytics retrieved successfully');
});

export const getHabits = asyncHandler(async (req: Request, res: Response) => {
  const data = await analyticsService.getHabitAnalytics(req.user!.id);
  return ApiResponse.success(res, data, 'Habit analytics retrieved successfully');
});
