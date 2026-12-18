"use client";
import { useEffect, useState } from "react";
import { api, ApiError } from "./api";
import { apiCache } from "./cache";

type State<T> = { data: T | null; error: string | null; loading: boolean; status?: number };

type Options<T> = {
  /** Sends the log-in token. These answers are never cached or shared. */
  auth?: boolean;
  /** Data made at build time: shown at once, then refreshed in the background. */
  initial?: T;
  /** How long a fetched answer is reused before fetching again. */
  ttlMs?: number;
};

const TTL = 60_000;

// The cache is read only in the browser, and only after the first page has
// hydrated: the first render must match the HTML the server made, which knew
// nothing about this visitor's cache.
let hydrated = false;

// Loads `path` from the API whenever it changes. Pass null to skip.
// Public answers go through one shared cache, so components asking for the
// same address share one request.
export function useApi<T>(path: string | null, opts: Options<T> = {}): State<T> & { reload: () => void } {
  const { auth = false, initial, ttlMs = TTL } = opts;
  const cacheable = !!path && !auth;
  const inBrowser = typeof window !== "undefined";
  if (cacheable && inBrowser && initial !== undefined) apiCache.seed(path, initial);

  const known = (): T | null => {
    if (!cacheable) return null;
    if (hydrated) return apiCache.peek<T>(path) ?? initial ?? null;
    return initial ?? null;
  };
  const [state, setState] = useState<State<T> & { key: string | null }>(() => ({
    data: known(),
    error: null,
    loading: !!path && known() === null,
    key: path,
  }));
  const [nonce, setNonce] = useState(0);

  // Reset straight away when the path changes (render-time update, no effect needed).
  if (state.key !== path) {
    const data = known();
    setState({ data, error: null, loading: !!path && data === null, key: path });
  }

  useEffect(() => {
    hydrated = true;
  }, []);

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    const request = auth ? api<T>(path, { auth }) : apiCache.load(path, () => api<T>(path), ttlMs);
    request
      .then((data) => !cancelled && setState({ data, error: null, loading: false, key: path }))
      .catch((err: ApiError) => {
        if (cancelled) return;
        // Keep what is already on screen (built-in data); just report the failure.
        setState((s) => ({ data: s.key === path ? s.data : null, error: err.message, status: err.status, loading: false, key: path }));
      });
    return () => {
      cancelled = true;
    };
  }, [path, auth, ttlMs, nonce]);

  return {
    data: state.data,
    error: state.error,
    status: state.status,
    loading: state.loading,
    // Show the loading state straight away, so a retry visibly does something.
    reload: () => {
      if (cacheable) apiCache.drop(path);
      setState((s) => ({ ...s, error: null, loading: true }));
      setNonce((n) => n + 1);
    },
  };
}
