"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Minimal client data loader: { data, error, loading, reload, setData }. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const latest = useRef<symbol | null>(null);
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });

  const reload = useCallback(async () => {
    const current = Symbol();
    latest.current = current;
    setLoading(true);
    setError("");
    try {
      const result = await fnRef.current();
      if (current === latest.current) setData(result);
    } catch (e) {
      if (current === latest.current) setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      if (current === latest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount / when deps change
    reload();
    return () => { latest.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, error, loading, reload, setData };
}
