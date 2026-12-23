import { useMutation } from "@tanstack/react-query";

import { toaster } from "@/components/ui/toaster";
import { profileService } from "@/services/profile.service";
import { useAuthStore } from "@/stores/authStore";
import type { ApiResponse } from "@/types/api.types";
import type { AuthUser } from "@/types/auth.types";
import { getErrorMessage } from "@/utils/error.utils";

const showError = (error: unknown) => {
  toaster.create({ title: getErrorMessage(error), type: "error" });
};

/** Simpan user terbaru, supaya nama dan foto di header langsung berganti. */
const useSaveUser = (title: string) => {
  const setUser = useAuthStore((state) => state.setUser);

  return {
    onSuccess: ({ data }: ApiResponse<AuthUser>) => {
      setUser(data);
      toaster.create({ title, type: "success" });
    },
    onError: showError,
  };
};

export const useUpdateProfile = () =>
  useMutation({ mutationFn: profileService.update, ...useSaveUser("Profile updated") });

export const useUpdateAvatar = () =>
  useMutation({ mutationFn: profileService.updateAvatar, ...useSaveUser("Photo updated") });

export const useRemoveAvatar = () =>
  useMutation({ mutationFn: profileService.removeAvatar, ...useSaveUser("Photo removed") });

export const useChangePassword = () =>
  useMutation({
    mutationFn: profileService.changePassword,
    onSuccess: () => {
      toaster.create({ title: "Password changed", type: "success" });
    },
    onError: showError,
  });
