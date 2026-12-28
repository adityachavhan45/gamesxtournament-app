/**
 * In-memory copy of recent API answers for this app session (nothing is stored on the phone).
 * Screens show the last answer at once and always ask the backend again; see hooks/useApi.
 * Keys are the API paths (lib/api/cacheKeys).
 */
const entries = new Map<string, { data: unknown }>();
const listeners = new Set<() => void>();

export function getCacheEntry(key: string): { data: unknown } | undefined {
  return entries.get(key);
}

export function readCache<T>(key: string): T | undefined {
  return entries.get(key)?.data as T | undefined;
}

/** Stores answers and tells the screens showing them. */
export function writeCache(items: readonly (readonly [key: string, data: unknown])[]) {
  let changed = false;
  for (const [key, data] of items) {
    if (entries.get(key)?.data === data) continue;
    entries.set(key, { data });
    changed = true;
  }
  if (changed) listeners.forEach((l) => l());
}

export function subscribeCache(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
