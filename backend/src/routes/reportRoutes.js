import { Router } from 'express';

export function createReportRoutes(controller) {
  const router = Router();

  router.get('/summary', controller.summary);
  router.get('/overdue', controller.overdue);

  return router;
}
