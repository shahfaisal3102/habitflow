import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { usersService } from './users.service';

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const profile = await usersService.getProfile(req.user!.id);
  return ApiResponse.success(res, profile, 'Profile retrieved successfully');
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  const profile = await usersService.updateProfile(req.user!.id, req.body);
  return ApiResponse.success(res, profile, 'Profile updated successfully');
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  await usersService.changePassword(req.user!.id, req.body.currentPassword, req.body.newPassword);
  return ApiResponse.success(res, null, 'Password updated successfully');
});

export const getSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await usersService.getSettings(req.user!.id);
  return ApiResponse.success(res, settings, 'Settings retrieved successfully');
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await usersService.updateSettings(req.user!.id, req.body);
  return ApiResponse.success(res, settings, 'Settings updated successfully');
});

export const deleteMe = asyncHandler(async (req: Request, res: Response) => {
  await usersService.deleteAccount(req.user!.id);
  return ApiResponse.success(res, null, 'Account deactivated successfully');
});
