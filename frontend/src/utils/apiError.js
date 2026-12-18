const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';
const OFFLINE_MESSAGE = 'Cannot reach the server. Check your connection and try again.';

export function getErrorMessage(error) {
  if (error?.request && !error.response) return OFFLINE_MESSAGE;
  const body = error?.response?.data;
  if (body?.errors?.length) return body.errors.join('. ');
  return body?.message || FALLBACK_MESSAGE;
}
