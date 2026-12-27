import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { calendarService } from './calendar.service';

export const getMonth = asyncHandler(async (req: Request, res: Response) => {
  const now = new Date();
  const year = Number(req.query.year) || now.getUTCFullYear();
  const month = Number(req.query.month) || now.getUTCMonth() + 1;
  const data = await calendarService.getMonthCalendar(req.user!.id, year, month);
  return ApiResponse.success(res, data, 'Monthly calendar retrieved successfully');
});

export const getYear = asyncHandler(async (req: Request, res: Response) => {
  const year = Number(req.query.year) || new Date().getUTCFullYear();
  const data = await calendarService.getYearHeatmap(req.user!.id, year);
  return ApiResponse.success(res, data, 'Yearly heatmap retrieved successfully');
});
