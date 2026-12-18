import { HTTP_STATUS } from '../config/constants.js';

export function sendSuccess(res, data = {}, message = '', status = HTTP_STATUS.OK) {
  res.status(status).json({ success: true, message, data });
}
