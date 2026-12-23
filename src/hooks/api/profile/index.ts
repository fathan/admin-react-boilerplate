import { useMutation, useQuery } from "@tanstack/react-query";

import { toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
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

export const profileKeys = { all: ["profile"] as const };

/**
 * Ambil ulang data dan izin user saat aplikasi dibuka dan saat tabnya kembali aktif, supaya perubahan role
 * berlaku tanpa login ulang. Kegagalannya diabaikan; data dari login tetap dipakai.
 */
export const useSyncProfile = () => {
  const token = useAuthStore((state) => state.token);

  useQuery(
    {
      queryKey: profileKeys.all,
      queryFn: async () => {
        const { data } = await profileService.get();
        // Jangan menimpa sesi yang sudah berganti selama menunggu
        if (useAuthStore.getState().token === token) useAuthStore.getState().setUser(data);
        return data;
      },
      enabled: !!token,
      staleTime: 60_000,
      retry: false,
    },
    queryClient
  );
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
