// A small in-memory cache for API responses, shared by every component on the
// page, so the same address is fetched once rather than by each component.
// Requests for the same key that overlap share one fetch. Failures are not
// kept, so the next load tries again.

type Entry = { value: unknown; at: number };

export function createCache(now: () => number = () => Date.now()) {
  const values = new Map<string, Entry>();
  const pending = new Map<string, Promise<unknown>>();

  return {
    load<T>(key: string, fn: () => Promise<T>, ttlMs: number): Promise<T> {
      const hit = values.get(key);
      if (hit && now() - hit.at < ttlMs) return Promise.resolve(hit.value as T);
      const running = pending.get(key);
      if (running) return running as Promise<T>;
      const p = fn()
        .then((value) => {
          values.set(key, { value, at: now() });
          return value;
        })
        .finally(() => pending.delete(key));
      pending.set(key, p);
      return p;
    },

    peek<T>(key: string): T | undefined {
      return values.get(key)?.value as T | undefined;
    },

    /** Stores data made at build time. It is shown at once but counts as stale. */
    seed<T>(key: string, value: T): void {
      if (!values.has(key)) values.set(key, { value, at: -Infinity });
    },

    drop(key: string): void {
      values.delete(key);
    },
  };
}

export type Cache = ReturnType<typeof createCache>;

/** The one cache the whole site shares. */
export const apiCache = createCache();
