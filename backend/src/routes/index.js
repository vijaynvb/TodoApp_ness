import { Router } from 'express';
import { sendSuccess } from '../utils/response.js';
import { createReportRoutes } from './reportRoutes.js';
import { createTaskRoutes } from './taskRoutes.js';

export function createApiRouter({ controllers, authenticate }) {
  const router = Router();

  router.get('/health', (req, res) => sendSuccess(res, {}, 'OK'));
  router.post('/auth/login', controllers.auth.login);

  // Everything registered below requires a valid token.
  router.use(authenticate);
  router.use('/tasks', createTaskRoutes(controllers.task));
  router.use('/reports', createReportRoutes(controllers.report));

  return router;
}
