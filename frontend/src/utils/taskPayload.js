import { DEFAULT_PRIORITY, TASK_STATUS } from './constants.js';

export const toFormValues = (task) => ({
  title: task?.title ?? '',
  description: task?.description ?? '',
  priority: task?.priority ?? DEFAULT_PRIORITY,
  status: task?.status ?? TASK_STATUS.TODO,
  dueDate: task?.dueDate ?? '',
  assigneeId: task ? String(task.assigneeId) : '',
});

const toPayload = ({ title, description, priority, status, dueDate, assigneeId }) => ({
  title: title.trim(),
  description,
  priority,
  status,
  dueDate,
  ...(assigneeId && { assigneeId: Number(assigneeId) }),
});

/** New tasks always start as TODO, and the API rejects a status on create. */
export function toCreatePayload(values) {
  const payload = toPayload(values);
  delete payload.status;
  return payload;
}

/** Only the fields that differ from the stored task. */
export function toUpdatePayload(values, task) {
  return Object.fromEntries(
    Object.entries(toPayload(values)).filter(([field, value]) => value !== task[field]),
  );
}
