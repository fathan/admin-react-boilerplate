import type { ApiResponse } from "@/types/api.types";
import type { AuthUser, ChangePasswordPayload, UpdateProfilePayload } from "@/types/auth.types";
import { api, postFormData } from "./api";

const PATH = "/cms/profile";

/** Akun milik user yang sedang login. Servernya mengenali user dari token, jadi tidak ada id di sini. */
export const profileService = {
  get: async () => {
    const { data } = await api.get<ApiResponse<AuthUser>>(PATH);
    return data;
  },

  update: async (payload: UpdateProfilePayload) => {
    const { data } = await api.put<ApiResponse<AuthUser>>(PATH, payload);
    return data;
  },

  updateAvatar: async (avatar: File) => {
    const { data } = await postFormData<ApiResponse<AuthUser>>(`${PATH}/avatar`, { avatar });
    return data;
  },

  removeAvatar: async () => {
    const { data } = await api.delete<ApiResponse<AuthUser>>(`${PATH}/avatar`);
    return data;
  },

  changePassword: async (payload: ChangePasswordPayload) => {
    const { data } = await api.put<ApiResponse<null>>(`${PATH}/password`, payload);
    return data;
  },
};
