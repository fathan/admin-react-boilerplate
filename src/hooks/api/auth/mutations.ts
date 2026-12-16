import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import type { LoginPayload } from "@/types/auth.types";

export function useLogin(
  options?: UseMutationOptions<
    Awaited<ReturnType<typeof authService.login>>,
    unknown,
    LoginPayload
  >
) {
  return useMutation({
    mutationFn: authService.login,
    ...options,
  });
}