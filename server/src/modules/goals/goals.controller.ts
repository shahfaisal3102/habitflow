import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { goalsService } from './goals.service';

export const listGoals = asyncHandler(async (req: Request, res: Response) => {
  const goals = await goalsService.list(req.user!.id);
  return ApiResponse.success(res, goals, 'Goals retrieved successfully');
});

export const createGoal = asyncHandler(async (req: Request, res: Response) => {
  const goal = await goalsService.create(req.user!.id, req.body);
  return ApiResponse.created(res, goal, 'Goal created successfully');
});

export const updateGoal = asyncHandler(async (req: Request, res: Response) => {
  const goal = await goalsService.update(req.user!.id, String(req.params.id), req.body);
  return ApiResponse.success(res, goal, 'Goal updated successfully');
});

export const deleteGoal = asyncHandler(async (req: Request, res: Response) => {
  await goalsService.remove(req.user!.id, String(req.params.id));
  return ApiResponse.success(res, null, 'Goal deleted successfully');
});
