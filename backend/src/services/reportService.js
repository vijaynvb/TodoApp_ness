import { TASK_STATUS } from '../config/constants.js';

/** Reports reuse the task service, so they inherit its visibility rules. */
export function createReportService({ taskService }) {
  return {
    summary(user) {
      const counts = Object.fromEntries(Object.values(TASK_STATUS).map((status) => [status, 0]));
      taskService.list(user).forEach((task) => {
        counts[task.status] += 1;
      });
      return counts;
    },

    overdue: (user) => taskService.list(user, { isOverdue: true }),
  };
}
