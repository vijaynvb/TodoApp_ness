import { unauthorized } from '../utils/errors.js';

const BEARER_PATTERN = /^Bearer (\S+)$/i;

export function createAuthenticate({ authService }) {
  return (req, res, next) => {
    const match = BEARER_PATTERN.exec(req.headers.authorization ?? '');
    if (!match) throw unauthorized();
    req.user = authService.authenticate(match[1]);
    next();
  };
}
