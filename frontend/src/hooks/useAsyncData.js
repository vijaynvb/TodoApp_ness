import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../utils/apiError.js';

/**
 * Loads data with a memoised `loader`. Results from a superseded request are ignored.
 */
export function useAsyncData(loader) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({});

  useEffect(() => {
    let isCurrent = true;
    const settle = (outcome) => {
      if (isCurrent) setResult({ loader, attempt, ...outcome });
    };
    loader().then(
      (data) => settle({ data }),
      (error) => settle({ error: getErrorMessage(error) }),
    );
    return () => {
      isCurrent = false;
    };
  }, [loader, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const isLoading = result.loader !== loader || result.attempt !== attempt;

  return {
    isLoading,
    data: isLoading ? undefined : result.data,
    error: isLoading ? undefined : result.error,
    reload,
  };
}
