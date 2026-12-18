const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID_PATTERN = /^[1-9]\d*$/;

const withoutEmpty = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

export function validateLogin({ email, password }) {
  return withoutEmpty({
    email: EMAIL_PATTERN.test(email.trim()) ? '' : 'Enter a valid email address.',
    password: password ? '' : 'Enter your password.',
  });
}

/** `minDueDate` applies to new tasks only; the API allows past dates on update. */
export function validateTask({ title, dueDate, assigneeId }, { minDueDate } = {}) {
  let dueDateError = '';
  if (!dueDate) dueDateError = 'Choose a due date.';
  else if (minDueDate && dueDate < minDueDate) dueDateError = 'Due date cannot be in the past.';

  return withoutEmpty({
    title: title.trim() ? '' : 'Enter a title.',
    dueDate: dueDateError,
    assigneeId:
      !assigneeId || ID_PATTERN.test(assigneeId) ? '' : 'Assignee ID must be a positive number.',
  });
}
