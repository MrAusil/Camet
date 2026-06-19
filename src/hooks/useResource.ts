// Generic data-loading hook with explicit loading / empty / error / retry
// states. Every page should consume backend data through this hook (or
// TanStack Query) so we never assume data exists.

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiError, Result } from "@/types";

export type ResourceState<T> = {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  isEmpty: boolean;
  refetch: () => Promise<void>;
};

function defaultIsEmpty<T>(data: T | null): boolean {
  if (data === null || data === undefined) return true;
  if (Array.isArray(data)) return data.length === 0;
  if (typeof data === "object" && data !== null && "items" in (data as object)) {
    const items = (data as { items?: unknown[] }).items;
    return !items || items.length === 0;
  }
  return false;
}

export function useResource<T>(
  fetcher: () => Promise<Result<T>>,
  deps: ReadonlyArray<unknown> = [],
  options: { isEmpty?: (data: T | null) => boolean } = {},
): ResourceState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const cancelled = useRef(false);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetcher();
    if (cancelled.current) return;
    if (result.error) {
      setError(result.error);
      setData(null);
    } else {
      setData(result.data);
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    cancelled.current = false;
    void run();
    return () => {
      cancelled.current = true;
    };
  }, [run]);

  const isEmpty = (options.isEmpty ?? defaultIsEmpty)(data);
  return { data, loading, error, isEmpty, refetch: run };
}
