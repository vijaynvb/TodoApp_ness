const FILTER_COLUMNS = ['status', 'priority', 'assigneeId'];
const WRITABLE_COLUMNS = [
  'title',
  'description',
  'priority',
  'status',
  'dueDate',
  'assigneeId',
  'updatedAt',
];
const INSERT_COLUMNS = [...WRITABLE_COLUMNS, 'createdAt'];

export function createTaskRepository(db) {
  const insert = db.prepare(
    `INSERT INTO tasks (${INSERT_COLUMNS.join(', ')})
     VALUES (${INSERT_COLUMNS.map((column) => `@${column}`).join(', ')})`,
  );
  const update = db.prepare(
    `UPDATE tasks SET ${WRITABLE_COLUMNS.map((column) => `${column} = @${column}`).join(', ')}
     WHERE id = @id`,
  );
  const byId = db.prepare('SELECT * FROM tasks WHERE id = ?');
  const deleteById = db.prepare('DELETE FROM tasks WHERE id = ?');

  return {
    findById: (id) => byId.get(id),

    findAll(filters = {}) {
      // Column names come only from the allow-list; values are always bound.
      const columns = FILTER_COLUMNS.filter((column) => filters[column] !== undefined);
      const where = columns.map((column) => `${column} = ?`).join(' AND ');
      const sql = `SELECT * FROM tasks ${where && `WHERE ${where}`} ORDER BY dueDate, id`;
      return db.prepare(sql).all(columns.map((column) => filters[column]));
    },

    create: (task) => byId.get(insert.run(task).lastInsertRowid),

    update(task) {
      update.run(task);
      return byId.get(task.id);
    },

    remove: (id) => deleteById.run(id),
  };
}
