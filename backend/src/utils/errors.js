import { HTTP_STATUS } from '../config/constants.js';

export class AppError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export const validationError = (errors) =>
  new AppError(HTTP_STATUS.BAD_REQUEST, 'Validation failed', errors);

export const unauthorized = (message = 'Authentication required') =>
  new AppError(HTTP_STATUS.UNAUTHORIZED, message);

export const forbidden = (message) => new AppError(HTTP_STATUS.FORBIDDEN, message);

export const notFound = (message) => new AppError(HTTP_STATUS.NOT_FOUND, message);
