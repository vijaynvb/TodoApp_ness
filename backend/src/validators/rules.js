import { validationError } from '../utils/errors.js';
import { isCalendarDate } from '../utils/dates.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID_PATTERN = /^[1-9]\d*$/;

// Each rule returns an error message, or undefined when the value is valid.
export const rules = {
  string: (value) => (typeof value === 'string' ? undefined : 'must be a string'),
  nonBlankString: (value) =>
    typeof value === 'string' && value.trim() ? undefined : 'must be a non-empty string',
  email: (value) =>
    typeof value === 'string' && EMAIL_PATTERN.test(value) ? undefined : 'must be a valid email',
  date: (value) => (isCalendarDate(value) ? undefined : 'must be a date in YYYY-MM-DD format'),
  id: (value) =>
    Number.isSafeInteger(value) && value > 0 ? undefined : 'must be a positive integer',
  idText: (value) =>
    typeof value === 'string' && ID_PATTERN.test(value) && Number.isSafeInteger(Number(value))
      ? undefined
      : 'must be a positive integer',
  booleanText: (value) =>
    value === 'true' || value === 'false' ? undefined : 'must be true or false',
  oneOf: (allowed) => (value) =>
    Object.values(allowed).includes(value)
      ? undefined
      : `must be one of: ${Object.values(allowed).join(', ')}`,
};

const isPlainObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Validates `input` against `schema` ({ field: rule }) and returns only known fields.
 * `strict` rejects unknown fields; query strings leave it off.
 */
export function validate(input, schema, { required = [], strict = true } = {}) {
  if (!isPlainObject(input)) {
    throw validationError(['Request body must be a JSON object']);
  }
  const errors = [];
  if (strict) {
    Object.keys(input)
      .filter((field) => !Object.hasOwn(schema, field))
      .forEach((field) => errors.push(`${field} is not an allowed field`));
  }
  const result = {};
  Object.entries(schema).forEach(([field, rule]) => {
    if (input[field] === undefined) {
      if (required.includes(field)) errors.push(`${field} is required`);
      return;
    }
    const problem = rule(input[field]);
    if (problem) errors.push(`${field} ${problem}`);
    else result[field] = input[field];
  });
  if (errors.length) {
    throw validationError(errors);
  }
  return result;
}
