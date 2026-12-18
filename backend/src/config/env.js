import { DEFAULT_PORT } from './constants.js';

function required(source, name) {
  const value = source[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function loadConfig(source = process.env) {
  const port = Number(source.PORT || DEFAULT_PORT);
  if (!Number.isInteger(port) || port < 0) {
    throw new Error('PORT must be a non-negative integer');
  }
  return {
    port,
    jwtSecret: required(source, 'JWT_SECRET'),
    seedPassword: required(source, 'SEED_PASSWORD'),
  };
}
