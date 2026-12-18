export const API_BASE_URL = '/api';
export const API_TIMEOUT_MS = 10_000;
export const HTTP_UNAUTHORIZED = 401;

export const ROLES = Object.freeze({ EMPLOYEE: 'EMPLOYEE', MANAGER: 'MANAGER' });

export const TASK_STATUS = Object.freeze({
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
});

export const STATUS_LABELS = Object.freeze({
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
});

export const PRIORITY_LABELS = Object.freeze({ LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High' });
export const DEFAULT_PRIORITY = 'MEDIUM';

export const PATHS = Object.freeze({
  LOGIN: '/login',
  TASKS: '/',
  NEW_TASK: '/tasks/new',
  TASK: '/tasks/:id',
  EDIT_TASK: '/tasks/:id/edit',
  REPORTS: '/reports',
});

export const taskPath = (id) => `/tasks/${encodeURIComponent(id)}`;
export const editTaskPath = (id) => `${taskPath(id)}/edit`;
