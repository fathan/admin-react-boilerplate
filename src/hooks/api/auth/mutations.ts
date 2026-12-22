import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import type { ForgotPasswordPayload, LoginPayload, RegisterPayload } from "@/types/auth.types";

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

export function useRegister(
  options?: UseMutationOptions<
    Awaited<ReturnType<typeof authService.register>>,
    unknown,
    RegisterPayload
  >
) {
  return useMutation({
    mutationFn: authService.register,
    ...options,
  });
}

export function useForgotPassword(
  options?: UseMutationOptions<
    Awaited<ReturnType<typeof authService.forgotPassword>>,
    unknown,
    ForgotPasswordPayload
  >
) {
  return useMutation({
    mutationFn: authService.forgotPassword,
    ...options,
  });
}
