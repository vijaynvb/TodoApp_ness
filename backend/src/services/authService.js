import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PASSWORD_HASH_ROUNDS, TOKEN_ALGORITHM, TOKEN_LIFETIME } from '../config/constants.js';
import { unauthorized } from '../utils/errors.js';

export function createAuthService({ userRepository, jwtSecret }) {
  // Compared against when the email is unknown, so response time does not reveal accounts.
  const decoyHash = bcrypt.hashSync(randomUUID(), PASSWORD_HASH_ROUNDS);

  return {
    async login({ email, password }) {
      const record = userRepository.findCredentialsByEmail(email);
      const matches = await bcrypt.compare(password, record?.passwordHash ?? decoyHash);
      if (!record || !matches) {
        throw unauthorized('Invalid email or password');
      }
      const user = userRepository.findById(record.id);
      const token = jwt.sign({}, jwtSecret, {
        algorithm: TOKEN_ALGORITHM,
        expiresIn: TOKEN_LIFETIME,
        subject: String(user.id),
      });
      return { token, user };
    },

    authenticate(token) {
      let payload;
      try {
        payload = jwt.verify(token, jwtSecret, { algorithms: [TOKEN_ALGORITHM] });
      } catch {
        throw unauthorized('Invalid or expired token');
      }
      // Loaded on every request so role changes and removals apply immediately.
      const user = userRepository.findById(Number(payload.sub));
      if (!user) {
        throw unauthorized('Invalid or expired token');
      }
      return user;
    },
  };
}
