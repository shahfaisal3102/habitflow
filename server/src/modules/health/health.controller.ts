import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';

export const getHealth = (_req: Request, res: Response): Response => {
  return ApiResponse.success(
    res,
    {
      status: 'ok',
      service: 'habitflow-api',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    'HabitFlow API is healthy'
  );
};
