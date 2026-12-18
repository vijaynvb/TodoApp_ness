const PUBLIC_COLUMNS = 'id, name, email, role';

export function createUserRepository(db) {
  const insert = db.prepare(
    'INSERT INTO users (name, email, role, passwordHash) VALUES (@name, @email, @role, @passwordHash)',
  );
  const byId = db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`);
  const credentialsByEmail = db.prepare(
    `SELECT ${PUBLIC_COLUMNS}, passwordHash FROM users WHERE email = ?`,
  );

  return {
    create: (user) => byId.get(insert.run(user).lastInsertRowid),
    findById: (id) => byId.get(id),
    findCredentialsByEmail: (email) => credentialsByEmail.get(email),
  };
}
