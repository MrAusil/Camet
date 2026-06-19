// Single source for the currently authenticated user. Returns null until
// a backend session is wired in. Components must handle the null case
// (guest experience).

import { useResource } from "./useResource";
import { authService } from "@/services";
import type { User } from "@/types";

export function useCurrentUser() {
  const { data, loading, error, refetch } = useResource(
    () => authService.getSession(),
    [],
  );
  const user: User | null = data?.user ?? null;
  return {
    user,
    isAuthenticated: !!user,
    isGuest: !user,
    loading,
    error,
    refetch,
  };
}
