import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { achievementsService } from './achievements.service';

export const listAchievements = asyncHandler(async (req: Request, res: Response) => {
  const data = await achievementsService.getUserAchievements(req.user!.id);
  return ApiResponse.success(res, data, 'Achievements retrieved successfully');
});
