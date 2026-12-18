import { validateLogin } from '../validators/authValidator.js';
import { sendSuccess } from '../utils/response.js';

export function createAuthController({ authService }) {
  return {
    async login(req, res) {
      const session = await authService.login(validateLogin(req.body));
      sendSuccess(res, session, 'Logged in');
    },
  };
}
