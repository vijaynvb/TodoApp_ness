import express from 'express';
import { API_PREFIX } from './config/constants.js';
import { createDatabase } from './config/database.js';
import { seedUsers } from './config/seed.js';
import { createAuthController } from './controllers/authController.js';
import { createReportController } from './controllers/reportController.js';
import { createTaskController } from './controllers/taskController.js';
import { createAuthenticate } from './middleware/authenticate.js';
import { errorHandler, routeNotFound } from './middleware/errorHandler.js';
import { createTaskRepository } from './repositories/taskRepository.js';
import { createUserRepository } from './repositories/userRepository.js';
import { createApiRouter } from './routes/index.js';
import { createAuthService } from './services/authService.js';
import { createReportService } from './services/reportService.js';
import { createTaskService } from './services/taskService.js';

/** Composition root: builds the database, seeds it and wires the layers together. */
export async function createApp({ jwtSecret, seedPassword, clock }) {
  const db = createDatabase();
  const userRepository = createUserRepository(db);
  const taskRepository = createTaskRepository(db);
  await seedUsers(userRepository, seedPassword);

  const authService = createAuthService({ userRepository, jwtSecret });
  const taskService = createTaskService({ taskRepository, userRepository, clock });
  const reportService = createReportService({ taskService });

  const controllers = {
    auth: createAuthController({ authService }),
    task: createTaskController({ taskService }),
    report: createReportController({ reportService }),
  };

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());
  app.use(
    API_PREFIX,
    createApiRouter({ controllers, authenticate: createAuthenticate({ authService }) }),
  );
  app.use(routeNotFound);
  app.use(errorHandler);
  return app;
}
