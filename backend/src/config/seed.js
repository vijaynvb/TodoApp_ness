import bcrypt from 'bcryptjs';
import { PASSWORD_HASH_ROUNDS, ROLES } from './constants.js';

export const DEMO_USERS = Object.freeze([
  { name: 'Demo Employee', email: 'employee@example.com', role: ROLES.EMPLOYEE },
  { name: 'Demo Manager', email: 'manager@example.com', role: ROLES.MANAGER },
]);

export async function seedUsers(userRepository, password) {
  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);
  return DEMO_USERS.map((user) => userRepository.create({ ...user, passwordHash }));
}
