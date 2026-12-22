import type { ApiResponse } from "@/types/api.types";
import type { ForgotPasswordPayload, LoginPayload, LoginResult, RegisterPayload } from "@/types/auth.types";
import { api } from "./api";

export const authService = {
  login: async (payload: LoginPayload) => {
    const { data } = await api.post<ApiResponse<LoginResult>>("/cms/authentication/login", payload);
    return data;
  },

  register: async (payload: RegisterPayload) => {
    const { data } = await api.post<ApiResponse<null>>("/cms/authentication/register", payload);
    return data;
  },

  forgotPassword: async (payload: ForgotPasswordPayload) => {
    const { data } = await api.post<ApiResponse<null>>("/cms/authentication/forgot-password", payload);
    return data;
  },

  /** Token dikirim eksplisit karena sesi di browser bisa sudah dihapus lebih dulu. */
  logout: async (token: string) => {
    const { data } = await api.post<ApiResponse<null>>("/cms/logout", undefined, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data;
  },
};
