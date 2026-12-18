import { TASK_PRIORITY, TASK_STATUS } from '../config/constants.js';
import { validationError } from '../utils/errors.js';
import { rules, validate } from './rules.js';

const EDITABLE_FIELDS = {
  title: rules.nonBlankString,
  description: rules.string,
  priority: rules.oneOf(TASK_PRIORITY),
  dueDate: rules.date,
  assigneeId: rules.id,
};

const UPDATE_SCHEMA = { ...EDITABLE_FIELDS, status: rules.oneOf(TASK_STATUS) };

const FILTER_SCHEMA = {
  status: rules.oneOf(TASK_STATUS),
  priority: rules.oneOf(TASK_PRIORITY),
  assigneeId: rules.idText,
  isOverdue: rules.booleanText,
};

const trimTitle = (input) =>
  input.title === undefined ? input : { ...input, title: input.title.trim() };

export const validateTaskId = (params) =>
  Number(validate(params, { id: rules.idText }, { required: ['id'] }).id);

export const validateCreate = (body) =>
  trimTitle(validate(body, EDITABLE_FIELDS, { required: ['title', 'dueDate'] }));

export function validateUpdate(body) {
  const changes = trimTitle(validate(body, UPDATE_SCHEMA));
  if (!Object.keys(changes).length) {
    throw validationError(['At least one field is required']);
  }
  return changes;
}

export function validateFilters(query) {
  const { assigneeId, isOverdue, ...filters } = validate(query, FILTER_SCHEMA, { strict: false });
  if (assigneeId !== undefined) filters.assigneeId = Number(assigneeId);
  if (isOverdue !== undefined) filters.isOverdue = isOverdue === 'true';
  return filters;
}
