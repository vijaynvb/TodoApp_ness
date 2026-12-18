import { sendSuccess } from '../utils/response.js';

export function createReportController({ reportService }) {
  return {
    summary(req, res) {
      sendSuccess(res, reportService.summary(req.user));
    },
    overdue(req, res) {
      sendSuccess(res, reportService.overdue(req.user));
    },
  };
}
