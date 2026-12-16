import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { userService } from "@/services/user.service";
import { ServerSideParams } from "@/types/datatable.types";
import { toListParams } from "@/types/api.types";
import { userKeys } from "./keys";

// ─── useUsers (List) ───────────────────────────────

export function useUsers(params: ServerSideParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () =>
      userService.list(toListParams(params)),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });
}

// ─── useUserDetail ───────────────────────────────

export function useUserDetail(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userService.detail(id),
    enabled: !!id,
  });
}