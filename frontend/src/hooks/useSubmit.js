import { useState } from 'react';
import { getErrorMessage } from '../utils/apiError.js';

/** Tracks the pending and error state of a user-triggered request. */
export function useSubmit(action) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submit(...args) {
    setIsSubmitting(true);
    setError('');
    try {
      await action(...args);
    } catch (failure) {
      setError(getErrorMessage(failure));
    } finally {
      setIsSubmitting(false);
    }
  }

  return { submit, isSubmitting, error };
}
