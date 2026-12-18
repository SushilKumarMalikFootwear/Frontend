"use client";
import { useEffect, useState } from "react";
import { api, ApiError } from "./api";

type State<T> = { data: T | null; error: string | null; loading: boolean; status?: number };

// Loads `path` from the API whenever it changes. Pass null to skip.
export function useApi<T>(path: string | null, auth = false): State<T> & { reload: () => void } {
  const [state, setState] = useState<State<T> & { key: string | null }>({ data: null, error: null, loading: !!path, key: path });
  const [nonce, setNonce] = useState(0);

  // Reset immediately when the path changes (render-time update, no effect needed).
  if (state.key !== path) {
    setState({ data: null, error: null, loading: !!path, key: path });
  }

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    api<T>(path, { auth })
      .then((data) => !cancelled && setState({ data, error: null, loading: false, key: path }))
      .catch((err: ApiError) => !cancelled && setState({ data: null, error: err.message, status: err.status, loading: false, key: path }));
    return () => {
      cancelled = true;
    };
  }, [path, auth, nonce]);

  return {
    data: state.data,
    error: state.error,
    status: state.status,
    loading: state.loading,
    // Show the loading state straight away, so a retry visibly does something.
    reload: () => {
      setState((s) => ({ ...s, error: null, loading: true }));
      setNonce((n) => n + 1);
    },
  };
}
