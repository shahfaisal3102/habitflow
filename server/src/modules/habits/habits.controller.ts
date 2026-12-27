import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { habitsService } from './habits.service';

export const listHabits = asyncHandler(async (req: Request, res: Response) => {
  const q = req.query as Record<string, string>;
  const result = await habitsService.list({
    userId: req.user!.id,
    search: q.search,
    status: (q.status as 'ACTIVE' | 'ARCHIVED' | 'PAUSED' | 'ALL') || 'ACTIVE',
    categoryId: q.categoryId,
    type: q.type as 'BOOLEAN' | 'NUMERIC' | 'DURATION' | undefined,
    frequency: q.frequency as 'DAILY' | 'WEEKLY' | 'CUSTOM' | undefined,
    sortBy: (q.sortBy as 'createdAt' | 'name' | 'targetValue') || 'createdAt',
    sortOrder: (q.sortOrder as 'asc' | 'desc') || 'desc',
    page: Number(q.page) || 1,
    limit: Number(q.limit) || 20,
  });
  return ApiResponse.success(res, result.items, 'Habits retrieved successfully', 200, result.meta);
});

export const createHabit = asyncHandler(async (req: Request, res: Response) => {
  const habit = await habitsService.create(req.user!.id, req.body);
  return ApiResponse.created(res, habit, 'Habit created successfully');
});

export const getHabit = asyncHandler(async (req: Request, res: Response) => {
  const habit = await habitsService.getById(req.user!.id, String(req.params.id));
  return ApiResponse.success(res, habit, 'Habit retrieved successfully');
});

export const updateHabit = asyncHandler(async (req: Request, res: Response) => {
  const habit = await habitsService.update(req.user!.id, String(req.params.id), req.body);
  return ApiResponse.success(res, habit, 'Habit updated successfully');
});

export const deleteHabit = asyncHandler(async (req: Request, res: Response) => {
  await habitsService.remove(req.user!.id, String(req.params.id));
  return ApiResponse.success(res, null, 'Habit deleted successfully');
});
