import { rules, validate } from './rules.js';

const LOGIN_SCHEMA = { email: rules.email, password: rules.nonBlankString };

export const validateLogin = (body) =>
  validate(body, LOGIN_SCHEMA, { required: ['email', 'password'] });
