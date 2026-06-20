import type { Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import type { IApiResponse, IErrorDetail } from '../interfaces/index.js';
import type { PaginationMeta } from '../types/index.js';

export class ApiResponse {
  static success<T>(res: Response, data: T, statusCode: number = StatusCodes.OK): void {
    const response: IApiResponse<T> = {
      success: true,
      data,
      timestamp: new Date().toISOString(),
    };
    res.status(statusCode).json(response);
  }

  static created<T>(res: Response, data: T): void {
    ApiResponse.success(res, data, StatusCodes.CREATED);
  }

  static noContent(res: Response): void {
    res.status(StatusCodes.NO_CONTENT).send();
  }

  static paginated<T>(res: Response, data: T[], meta: PaginationMeta): void {
    const response: IApiResponse<T[]> = {
      success: true,
      data,
      meta,
      timestamp: new Date().toISOString(),
    };
    res.status(StatusCodes.OK).json(response);
  }

  static error(
    res: Response,
    statusCode: number,
    message: string,
    errors?: IErrorDetail[],
  ): void {
    const response: IApiResponse<null> = {
      success: false,
      data: null,
      errors: errors ?? [{ message }],
      timestamp: new Date().toISOString(),
    };
    res.status(statusCode).json(response);
  }
}
