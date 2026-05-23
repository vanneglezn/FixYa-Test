import { useCallback, useEffect, useState } from 'react';

export function useApi(fetcher, deps = [], options = {}) {
  const [data, setData] = useState(options.initialData ?? null);
  const [loading, setLoading] = useState(Boolean(options.immediate ?? true));
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err);
      if (options.throwOnError) throw err;
      return null;
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    if (options.immediate === false) {
      setLoading(false);
      return;
    }
    execute();
  }, [execute]);

  return { data, setData, loading, error, execute };
}
