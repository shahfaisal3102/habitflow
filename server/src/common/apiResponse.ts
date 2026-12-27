import { Response } from 'express';

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export interface ApiResponsePayload<T> {
  success: boolean;
  message: string;
  data: T | null;
  meta: ApiMeta | null;
}

export class ApiResponse {
  static success<T>(
    res: Response,
    data: T,
    message = 'Operation completed successfully',
    statusCode = 200,
    meta: ApiMeta | null = null
  ): Response<ApiResponsePayload<T>> {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      meta,
    });
  }

  static created<T>(
    res: Response,
    data: T,
    message = 'Resource created successfully',
    meta: ApiMeta | null = null
  ): Response<ApiResponsePayload<T>> {
    return ApiResponse.success(res, data, message, 201, meta);
  }

  static error(
    res: Response,
    message = 'An unexpected error occurred',
    statusCode = 500,
    errors: unknown = null
  ): Response {
    return res.status(statusCode).json({
      success: false,
      message,
      data: errors,
      meta: null,
    });
  }
}
