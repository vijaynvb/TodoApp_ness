import { HTTP_STATUS } from '../config/constants.js';
import { sendSuccess } from '../utils/response.js';
import {
  validateCreate,
  validateFilters,
  validateTaskId,
  validateUpdate,
} from '../validators/taskValidator.js';

export function createTaskController({ taskService }) {
  return {
    list(req, res) {
      sendSuccess(res, taskService.list(req.user, validateFilters(req.query)));
    },
    get(req, res) {
      sendSuccess(res, taskService.get(req.user, validateTaskId(req.params)));
    },
    create(req, res) {
      const task = taskService.create(req.user, validateCreate(req.body));
      sendSuccess(res, task, 'Task created', HTTP_STATUS.CREATED);
    },
    update(req, res) {
      const id = validateTaskId(req.params);
      const task = taskService.update(req.user, id, validateUpdate(req.body));
      sendSuccess(res, task, 'Task updated');
    },
    remove(req, res) {
      taskService.remove(req.user, validateTaskId(req.params));
      sendSuccess(res, {}, 'Task deleted');
    },
    reopen(req, res) {
      const task = taskService.reopen(req.user, validateTaskId(req.params));
      sendSuccess(res, task, 'Task reopened');
    },
  };
}
