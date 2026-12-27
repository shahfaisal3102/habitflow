import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { authService } from './auth.service';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(req.body, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });
  return ApiResponse.created(res, result, 'Registration successful');
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });
  return ApiResponse.success(res, result, 'Login successful');
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.refresh(req.body.refreshToken, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });
  return ApiResponse.success(res, result, 'Token refreshed successfully');
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await authService.logout(req.user?.id, req.body?.refreshToken);
  return ApiResponse.success(res, null, 'Logged out successfully');
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.forgotPassword(req.body.email);
  return ApiResponse.success(res, result, result.message);
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.resetPassword(req.body.token, req.body.password);
  return ApiResponse.success(res, null, 'Password has been reset successfully');
});
