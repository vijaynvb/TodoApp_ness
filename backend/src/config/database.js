import Database from 'better-sqlite3';
import { DATABASE_FILE, ROLES, TASK_PRIORITY, TASK_STATUS } from './constants.js';

const sqlList = (values) => Object.values(values).map((value) => `'${value}'`).join(', ');

const SCHEMA = `
  CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    role TEXT NOT NULL CHECK (role IN (${sqlList(ROLES)})),
    passwordHash TEXT NOT NULL
  );
  CREATE TABLE tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN (${sqlList(TASK_PRIORITY)})),
    status TEXT NOT NULL CHECK (status IN (${sqlList(TASK_STATUS)})),
    dueDate TEXT NOT NULL,
    assigneeId INTEGER NOT NULL REFERENCES users (id),
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
`;

export function createDatabase(file = DATABASE_FILE) {
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  return db;
}
