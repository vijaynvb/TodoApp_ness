import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../src/App.jsx';
import AuthProvider from '../src/context/AuthProvider.jsx';
import * as authService from '../src/services/authService.js';
import * as reportService from '../src/services/reportService.js';
import * as taskService from '../src/services/taskService.js';

jest.mock('../src/services/authService.js');
jest.mock('../src/services/reportService.js');
jest.mock('../src/services/taskService.js');

const EMPLOYEE = { id: 1, name: 'Demo Employee', role: 'EMPLOYEE' };
const MANAGER = { id: 2, name: 'Demo Manager', role: 'MANAGER' };
const TASK = {
  id: 7,
  title: 'Write report',
  description: '',
  status: 'TODO',
  priority: 'HIGH',
  dueDate: '2099-01-01',
  assigneeId: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  isOverdue: false,
};

// The demo value never reaches a server: the auth service is mocked.
async function signIn(user, path = '/') {
  authService.login.mockResolvedValue({ token: 'test-token', user });
  const actor = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
  await actor.type(screen.getByLabelText('Email'), 'demo@example.com');
  await actor.type(screen.getByLabelText('Password'), 'x');
  await actor.click(screen.getByRole('button', { name: 'Sign in' }));
  return actor;
}

beforeEach(() => jest.resetAllMocks());

test('validates the login form before calling the API', async () => {
  render(
    <MemoryRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

  expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
  expect(screen.getByText('Enter your password.')).toBeInTheDocument();
  expect(authService.login).not.toHaveBeenCalled();
});

test('lists tasks and passes the chosen filters to the API', async () => {
  taskService.listTasks.mockResolvedValue([TASK]);
  const actor = await signIn(EMPLOYEE);
  expect(await screen.findByRole('link', { name: 'Write report' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Reports' })).not.toBeInTheDocument();

  await actor.selectOptions(screen.getByLabelText('Status'), 'TODO');
  await actor.click(screen.getByLabelText('Overdue only'));

  expect(taskService.listTasks).toHaveBeenLastCalledWith({ status: 'TODO', isOverdue: 'true' });
});

test('shows the empty state', async () => {
  taskService.listTasks.mockResolvedValue([]);
  await signIn(EMPLOYEE);
  expect(await screen.findByText('There are no tasks yet.')).toBeInTheDocument();
});

test('shows the error state and retries', async () => {
  taskService.listTasks
    .mockRejectedValueOnce({ response: { data: { message: 'Something went wrong' } } })
    .mockResolvedValueOnce([TASK]);
  const actor = await signIn(EMPLOYEE);
  expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');

  await actor.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('link', { name: 'Write report' })).toBeInTheDocument();
});

test('redirects an employee away from reports', async () => {
  taskService.listTasks.mockResolvedValue([]);
  await signIn(EMPLOYEE, '/reports');
  expect(await screen.findByRole('heading', { name: 'Tasks' })).toBeInTheDocument();
  expect(reportService.getSummary).not.toHaveBeenCalled();
});

test('shows reports to a manager', async () => {
  reportService.getSummary.mockResolvedValue({ TODO: 3, IN_PROGRESS: 0, COMPLETED: 1 });
  reportService.getOverdue.mockResolvedValue([]);
  await signIn(MANAGER, '/reports');
  expect(await screen.findByText('3')).toBeInTheDocument();
  expect(screen.getByText('Nothing is overdue.')).toBeInTheDocument();
});

test('creates a task after rejecting a past due date', async () => {
  taskService.createTask.mockResolvedValue(TASK);
  taskService.getTask.mockResolvedValue(TASK);
  const actor = await signIn(EMPLOYEE, '/tasks/new');
  await actor.type(await screen.findByLabelText('Title'), 'Write report');
  await actor.type(screen.getByLabelText('Due date'), '2000-01-01');
  await actor.click(screen.getByRole('button', { name: 'Create task' }));
  expect(screen.getByText('Due date cannot be in the past.')).toBeInTheDocument();

  await actor.clear(screen.getByLabelText('Due date'));
  await actor.type(screen.getByLabelText('Due date'), '2099-01-01');
  await actor.click(screen.getByRole('button', { name: 'Create task' }));

  expect(await screen.findByText('Task created.')).toBeInTheDocument();
  expect(taskService.createTask).toHaveBeenCalledWith({
    title: 'Write report',
    description: '',
    priority: 'MEDIUM',
    dueDate: '2099-01-01',
  });
});

test('sends only the changed fields on edit', async () => {
  taskService.getTask.mockResolvedValue(TASK);
  taskService.updateTask.mockResolvedValue(TASK);
  const actor = await signIn(MANAGER, '/tasks/7/edit');
  await actor.selectOptions(await screen.findByLabelText('Status'), 'COMPLETED');
  await actor.click(screen.getByRole('button', { name: 'Save changes' }));

  expect(await screen.findByText('Task updated.')).toBeInTheDocument();
  expect(taskService.updateTask).toHaveBeenCalledWith(7, { status: 'COMPLETED' });
});

test('lets only a manager reopen a completed task', async () => {
  const completed = { ...TASK, status: 'COMPLETED' };
  taskService.getTask.mockResolvedValueOnce(completed).mockResolvedValue(TASK);
  taskService.reopenTask.mockResolvedValue(TASK);
  const actor = await signIn(MANAGER, '/tasks/7');
  await actor.click(await screen.findByRole('button', { name: 'Reopen task' }));

  expect(await screen.findByRole('link', { name: 'Edit task' })).toBeInTheDocument();
  expect(screen.getByText('Task reopened.')).toBeInTheDocument();
});

test('confirms before deleting a task', async () => {
  taskService.getTask.mockResolvedValue(TASK);
  taskService.deleteTask.mockResolvedValue({});
  taskService.listTasks.mockResolvedValue([]);
  const actor = await signIn(EMPLOYEE, '/tasks/7');
  await actor.click(await screen.findByRole('button', { name: 'Delete task' }));
  expect(taskService.deleteTask).not.toHaveBeenCalled();

  await actor.click(screen.getByRole('button', { name: 'Confirm delete' }));
  expect(await screen.findByText('Task deleted.')).toBeInTheDocument();
});
