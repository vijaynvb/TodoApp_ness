import { HTTP_STATUS } from '../config/constants.js';
import { AppError, notFound } from '../utils/errors.js';

export function routeNotFound() {
  throw notFound('Resource not found');
}

function toAppError(error) {
  if (error instanceof AppError) return error;
  // Body parser failures (malformed or oversized JSON) carry a 4xx status.
  if (error.status >= HTTP_STATUS.BAD_REQUEST && error.status < HTTP_STATUS.INTERNAL_ERROR) {
    return new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid request body');
  }
  console.error(error);
  return new AppError(HTTP_STATUS.INTERNAL_ERROR, 'Something went wrong');
}

// Express identifies error handlers by their four parameters.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  const { status, message, errors } = toAppError(error);
  res.status(status).json({ success: false, message, errors });
}
