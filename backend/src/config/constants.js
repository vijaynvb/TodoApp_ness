export const ROLES = Object.freeze({ EMPLOYEE: 'EMPLOYEE', MANAGER: 'MANAGER' });

export const TASK_STATUS = Object.freeze({
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
});

export const TASK_PRIORITY = Object.freeze({ LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH' });

export const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
});

export const API_PREFIX = '/api';
export const DEFAULT_PORT = 4000;
export const DATABASE_FILE = ':memory:';
export const TOKEN_ALGORITHM = 'HS256';
export const TOKEN_LIFETIME = '1h';
export const PASSWORD_HASH_ROUNDS = 10;
