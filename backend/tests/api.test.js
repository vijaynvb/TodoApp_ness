import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { DEMO_USERS } from '../src/config/seed.js';

const jwtSecret = randomUUID();
const seedPassword = randomUUID();
const START = new Date('2030-06-15T12:00:00Z');
const TODAY = '2030-06-15';
const YESTERDAY = '2030-06-14';
const TOMORROW = '2030-06-16';

let app;
let now;
let employee;
let manager;

async function loginAs(role) {
  const { email } = DEMO_USERS.find((user) => user.role === role);
  const res = await request(app).post('/api/auth/login').send({ email, password: seedPassword });
  return res.body.data;
}

function as(session, method, path) {
  return request(app)[method](`/api${path}`).set('Authorization', `Bearer ${session.token}`);
}

async function createTask(session, overrides = {}) {
  const res = await as(session, 'post', '/tasks').send({
    title: 'Write report',
    dueDate: TOMORROW,
    ...overrides,
  });
  expect(res.status).toBe(201);
  return res.body.data;
}

beforeEach(async () => {
  now = START;
  app = await createApp({ jwtSecret, seedPassword, clock: () => now });
  employee = await loginAs('EMPLOYEE');
  manager = await loginAs('MANAGER');
});

describe('health and authentication', () => {
  test('health is public', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('login returns a token and a user without the password hash', () => {
    expect(employee.token).toEqual(expect.any(String));
    expect(Object.keys(employee.user).sort()).toEqual(['email', 'id', 'name', 'role']);
  });

  test.each([
    ['wrong password', { email: 'employee@example.com', password: 'nope' }, 401],
    ['unknown email', { email: 'ghost@example.com', password: 'nope' }, 401],
    ['missing password', { email: 'employee@example.com' }, 400],
  ])('rejects a login with %s', async (_, body, status) => {
    const res = await request(app).post('/api/auth/login').send(body);
    expect(res.status).toBe(status);
  });

  test.each(['/tasks', '/reports/summary', '/reports/overdue'])(
    '%s requires a token',
    async (path) => {
      const res = await request(app).get(`/api${path}`);
      expect(res.status).toBe(401);
    },
  );

  test('rejects a token signed with another secret', async () => {
    const forged = { token: jwt.sign({}, randomUUID(), { subject: String(manager.user.id) }) };
    expect((await as(forged, 'get', '/tasks')).status).toBe(401);
  });
});

describe('creating tasks', () => {
  test('applies defaults and assigns the caller', async () => {
    const task = await createTask(employee, { title: '  Padded  ', dueDate: TODAY });
    expect(task).toMatchObject({
      title: 'Padded',
      description: '',
      priority: 'MEDIUM',
      status: 'TODO',
      assigneeId: employee.user.id,
      isOverdue: false,
    });
  });

  test.each([
    ['no title', { dueDate: TOMORROW }],
    ['blank title', { title: '   ', dueDate: TOMORROW }],
    ['no dueDate', { title: 'x' }],
    ['past dueDate', { title: 'x', dueDate: YESTERDAY }],
    ['impossible dueDate', { title: 'x', dueDate: '2030-02-30' }],
    ['unknown field', { title: 'x', dueDate: TOMORROW, status: 'COMPLETED' }],
    ['bad priority', { title: 'x', dueDate: TOMORROW, priority: 'URGENT' }],
  ])('rejects %s', async (_, body) => {
    const res = await as(employee, 'post', '/tasks').send(body);
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false, message: 'Validation failed' });
  });

  test('only a manager can assign to someone else', async () => {
    const denied = await as(employee, 'post', '/tasks').send({
      title: 'x',
      dueDate: TOMORROW,
      assigneeId: manager.user.id,
    });
    expect(denied.status).toBe(403);

    const task = await createTask(manager, { assigneeId: employee.user.id });
    expect(task.assigneeId).toBe(employee.user.id);
  });

  test('rejects an assignee who does not exist', async () => {
    const res = await as(manager, 'post', '/tasks').send({
      title: 'x',
      dueDate: TOMORROW,
      assigneeId: 999,
    });
    expect(res.status).toBe(400);
  });
});

describe('ownership', () => {
  test('employees see and change only their own tasks', async () => {
    const other = await createTask(manager);
    const own = await createTask(employee);

    const list = await as(employee, 'get', '/tasks');
    expect(list.body.data.map((task) => task.id)).toEqual([own.id]);
    expect((await as(manager, 'get', '/tasks')).body.data).toHaveLength(2);

    const path = `/tasks/${other.id}`;
    expect((await as(employee, 'get', path)).status).toBe(403);
    expect((await as(employee, 'patch', path).send({ title: 'y' })).status).toBe(403);
    expect((await as(employee, 'delete', path)).status).toBe(403);
    expect(
      (await as(employee, 'get', `/tasks?assigneeId=${manager.user.id}`)).status,
    ).toBe(403);
  });

  test('only a manager can reassign', async () => {
    const task = await createTask(employee);
    const body = { assigneeId: manager.user.id };

    expect((await as(employee, 'patch', `/tasks/${task.id}`).send(body)).status).toBe(403);

    const res = await as(manager, 'patch', `/tasks/${task.id}`).send(body);
    expect(res.status).toBe(200);
    expect(res.body.data.assigneeId).toBe(manager.user.id);
  });
});

describe('completed tasks', () => {
  test('are read-only until a manager reopens them', async () => {
    const task = await createTask(employee);
    const path = `/tasks/${task.id}`;
    await as(employee, 'patch', path).send({ status: 'COMPLETED' }).expect(200);

    for (const session of [employee, manager]) {
      expect((await as(session, 'patch', path).send({ title: 'y' })).status).toBe(403);
      expect((await as(session, 'delete', path)).status).toBe(403);
    }
    expect((await as(employee, 'post', `${path}/reopen`)).status).toBe(403);

    const reopened = await as(manager, 'post', `${path}/reopen`);
    expect(reopened.body.data.status).toBe('TODO');
    await as(employee, 'patch', path).send({ title: 'y' }).expect(200);
    await as(manager, 'post', `${path}/reopen`).expect(400);
  });
});

describe('overdue flag and reports', () => {
  test('flags unfinished tasks once the due date has passed', async () => {
    const late = await createTask(employee);
    const done = await createTask(employee);
    await as(employee, 'patch', `/tasks/${done.id}`).send({ status: 'COMPLETED' });
    await createTask(manager, { dueDate: '2030-07-01' });
    now = new Date('2030-06-17T00:00:00Z');
    // Tokens use real time, so moving the task clock does not expire them.

    const overdue = await as(employee, 'get', '/reports/overdue');
    expect(overdue.body.data.map((task) => task.id)).toEqual([late.id]);

    const filtered = await as(manager, 'get', '/tasks?isOverdue=false');
    expect(filtered.body.data).toHaveLength(2);

    const summary = await as(employee, 'get', '/reports/summary');
    expect(summary.body.data).toEqual({ TODO: 1, IN_PROGRESS: 0, COMPLETED: 1 });
  });

  test('filters by status and rejects invalid filters', async () => {
    await createTask(employee);
    expect((await as(employee, 'get', '/tasks?status=COMPLETED')).body.data).toEqual([]);
    expect((await as(employee, 'get', '/tasks?status=DONE')).status).toBe(400);
    expect((await as(employee, 'get', '/tasks?status=TODO&status=TODO')).status).toBe(400);
  });
});

describe('errors', () => {
  test.each([
    ['/tasks/999', 404],
    ['/tasks/abc', 400],
    ['/unknown', 404],
  ])('GET %s returns %i', async (path, status) => {
    const res = await as(manager, 'get', path);
    expect(res.status).toBe(status);
    expect(res.body.success).toBe(false);
  });

  test('malformed JSON returns 400 without internals', async () => {
    const res = await as(employee, 'post', '/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title":');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ success: false, message: 'Invalid request body', errors: [] });
  });

  test('an empty update is rejected', async () => {
    const task = await createTask(employee);
    await as(employee, 'patch', `/tasks/${task.id}`).send({}).expect(400);
    await as(employee, 'delete', `/tasks/${task.id}`).expect(200);
  });
});
