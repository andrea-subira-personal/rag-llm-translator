import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../../services/httpClient";

const INTERVAL_MS = 1000;
const RETRY_MS = 3000;

/**
 * Load data and load it again every second while `isPending(data)` is true.
 *
 * `load` and `isPending` must keep the same identity between renders (useCallback or a function
 * declared outside the component). Otherwise every render would start a new request.
 */
export function usePolling<T>(load: () => Promise<T>, isPending: (data: T) => boolean) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [round, setRound] = useState(0);
  const reload = useCallback(() => setRound((current) => current + 1), []);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    async function poll() {
      try {
        const result = await load();
        if (cancelled) return;
        setData(result);
        setError(null);
        if (isPending(result)) timer = window.setTimeout(poll, INTERVAL_MS);
      } catch (cause) {
        if (cancelled) return;
        const failure = cause instanceof ApiError ? cause : new ApiError(String(cause));
        setError(failure);
        // A deleted document will not come back, but the server might
        if (failure.status !== 404) timer = window.setTimeout(poll, RETRY_MS);
      }
    }

    void poll();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [load, isPending, round]);

  return { data, error, reload };
}
