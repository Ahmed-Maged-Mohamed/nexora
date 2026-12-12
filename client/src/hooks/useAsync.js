import { useCallback, useState } from 'react';

// Small reusable hook for async actions with loading, error, and field-level details
export function useAsync() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const run = useCallback(async (fn) => {
    setLoading(true);
    setError('');
    setFieldErrors({});
    try {
      return await fn();
    } catch (err) {
      setError(err.message || 'The request failed. Please try again.');
      if (err.details) setFieldErrors(err.details);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, fieldErrors, setError, run };
}
