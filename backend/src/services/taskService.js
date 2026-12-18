import { ROLES, TASK_PRIORITY, TASK_STATUS } from '../config/constants.js';
import { toDateString } from '../utils/dates.js';
import { forbidden, notFound, validationError } from '../utils/errors.js';

const isManager = (user) => user.role === ROLES.MANAGER;
const isCompleted = (task) => task.status === TASK_STATUS.COMPLETED;

export function createTaskService({ taskRepository, userRepository, clock = () => new Date() }) {
  const today = () => toDateString(clock());

  const present = (task) => ({
    ...task,
    isOverdue: !isCompleted(task) && task.dueDate < today(),
  });

  function findAccessible(user, id) {
    const task = taskRepository.findById(id);
    if (!task) throw notFound('Task not found');
    if (!isManager(user) && task.assigneeId !== user.id) {
      throw forbidden('You can only access your own tasks');
    }
    return task;
  }

  function findEditable(user, id) {
    const task = findAccessible(user, id);
    if (isCompleted(task)) throw forbidden('Completed tasks are read-only until reopened');
    return task;
  }

  function assertAssigneeExists(assigneeId) {
    if (!userRepository.findById(assigneeId)) {
      throw validationError(['assigneeId does not match any user']);
    }
  }

  const save = (task, changes) =>
    present(taskRepository.update({ ...task, ...changes, updatedAt: clock().toISOString() }));

  return {
    list(user, { isOverdue, ...filters } = {}) {
      if (!isManager(user)) {
        if (filters.assigneeId !== undefined && filters.assigneeId !== user.id) {
          throw forbidden('You can only access your own tasks');
        }
        filters.assigneeId = user.id;
      }
      const tasks = taskRepository.findAll(filters).map(present);
      return isOverdue === undefined ? tasks : tasks.filter((task) => task.isOverdue === isOverdue);
    },

    get: (user, id) => present(findAccessible(user, id)),

    create(user, input) {
      const assigneeId = input.assigneeId ?? user.id;
      if (!isManager(user) && assigneeId !== user.id) {
        throw forbidden('Only managers can assign tasks to other users');
      }
      if (input.dueDate < today()) {
        throw validationError(['dueDate cannot be in the past']);
      }
      assertAssigneeExists(assigneeId);

      const now = clock().toISOString();
      return present(
        taskRepository.create({
          description: '',
          priority: TASK_PRIORITY.MEDIUM,
          ...input,
          assigneeId,
          status: TASK_STATUS.TODO,
          createdAt: now,
          updatedAt: now,
        }),
      );
    },

    update(user, id, changes) {
      const task = findEditable(user, id);
      if (changes.assigneeId !== undefined && changes.assigneeId !== task.assigneeId) {
        if (!isManager(user)) throw forbidden('Only managers can reassign tasks');
        assertAssigneeExists(changes.assigneeId);
      }
      return save(task, changes);
    },

    remove(user, id) {
      findEditable(user, id);
      taskRepository.remove(id);
    },

    reopen(user, id) {
      if (!isManager(user)) throw forbidden('Only managers can reopen tasks');
      const task = findAccessible(user, id);
      if (!isCompleted(task)) throw validationError(['Only completed tasks can be reopened']);
      return save(task, { status: TASK_STATUS.TODO });
    },
  };
}
