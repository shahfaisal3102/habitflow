import { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse';
import { asyncHandler } from '../../common/asyncHandler';
import { categoriesService } from './categories.service';

export const listCategories = asyncHandler(async (req: Request, res: Response) => {
  const categories = await categoriesService.list(req.user!.id);
  return ApiResponse.success(res, categories, 'Categories retrieved successfully');
});

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoriesService.create(req.user!.id, req.body);
  return ApiResponse.created(res, category, 'Category created successfully');
});

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoriesService.update(req.user!.id, String(req.params.id), req.body);
  return ApiResponse.success(res, category, 'Category updated successfully');
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  await categoriesService.remove(req.user!.id, String(req.params.id));
  return ApiResponse.success(res, null, 'Category deleted successfully');
});
