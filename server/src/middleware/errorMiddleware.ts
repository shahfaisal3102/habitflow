import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ApiResponse } from '../common/apiResponse';
import { AppError } from '../common/appError';
import { env } from '../config/env';

export const notFoundHandler = (req: Request, res: Response): Response => {
  return ApiResponse.error(res, `Route ${req.method} ${req.originalUrl} not found`, 404);
};

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (err instanceof AppError) {
    return ApiResponse.error(res, err.message, err.statusCode, err.details ?? null);
  }

  if (err instanceof ZodError) {
    return ApiResponse.error(res, 'Validation failed', 400, err.flatten().fieldErrors);
  }

  if (env.NODE_ENV !== 'test') {
    console.error('[Unhandled Error]', err);
  }

  const message =
    env.NODE_ENV === 'production' ? 'Internal server error' : err.message || 'Internal server error';

  return ApiResponse.error(res, message, 500);
};
