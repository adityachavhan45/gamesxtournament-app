import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { getCacheEntry, subscribeCache, writeCache } from "@/lib/api/cache";

interface ApiState<T> {
  key: string | null;
  data: T | undefined;
  error: Error | null;
}

interface Options {
  /**
   * Shares the answer with every screen using the same key (lib/api/cacheKeys): the last answer shows
   * at once and is always re-read from the backend in the background. Identical requests running at
   * the same time are sent once.
   */
  cacheKey?: string;
}

const inflight = new Map<string, Promise<unknown>>();

/** Runs an async fetcher whenever `key` changes (same hook as the website). */
export function useApi<T>(fetcher: () => Promise<T>, key: string, { cacheKey }: Options = {}) {
  const [reload, setReload] = useState(0);
  const fullKey = `${key}::${reload}`;
  const [state, setState] = useState<ApiState<T>>({ key: null, data: undefined, error: null });
  const getEntry = useCallback(() => (cacheKey === undefined ? undefined : getCacheEntry(cacheKey)), [cacheKey]);
  const entry = useSyncExternalStore(subscribeCache, getEntry, getEntry);

  useEffect(() => {
    let active = true;
    let request: Promise<T>;
    if (cacheKey === undefined) {
      request = fetcher();
    } else {
      // Join a request for the same data that is already running (not for an explicit refetch).
      const running = reload === 0 ? (inflight.get(cacheKey) as Promise<T> | undefined) : undefined;
      if (running) {
        request = running;
      } else {
        const started = fetcher();
        inflight.set(cacheKey, started);
        const clear = () => {
          if (inflight.get(cacheKey) === started) inflight.delete(cacheKey);
        };
        started.then(clear, clear);
        request = started;
      }
    }
    request.then(
      (data) => {
        if (cacheKey !== undefined) writeCache([[cacheKey, data]]);
        if (active) setState({ key: fullKey, data, error: null });
      },
      (error: unknown) => {
        if (active)
          setState((s) => ({
            key: fullKey,
            data: s.data,
            error: error instanceof Error ? error : new Error(String(error)),
          }));
      },
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  const refetch = useCallback(() => setReload((r) => r + 1), []);
  const loading = state.key !== fullKey;
  // The shared copy is the newest (every answer for this key lands there); otherwise this screen's own last answer.
  const data = entry !== undefined ? (entry.data as T) : state.data;

  return {
    data,
    error: state.error,
    loading,
    /** true only on the very first load (keeps stale data visible on refetch) */
    initialLoading: loading && data === undefined,
    refetch,
    setData: (updater: (d: T | undefined) => T) => {
      const next = updater(data);
      if (cacheKey !== undefined) writeCache([[cacheKey, next]]);
      setState((s) => ({ ...s, data: next }));
    },
  };
}
