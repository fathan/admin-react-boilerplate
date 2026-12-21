import { useModal } from "@/providers/modal.providers";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/authStore";

/** Akhiri sesi di server dan di browser. Dipakai juga oleh logout otomatis `AppIdleTimeout`. */
export const endSession = () => {
  const { token, logout } = useAuthStore.getState();

  // Sesi di browser tetap diakhiri walaupun server tidak bisa dihubungi.
  if (token) authService.logout(token).catch(() => undefined);
  logout();
};

/** Minta konfirmasi, lalu akhiri sesi di server dan di browser. */
export const useConfirmLogout = () => {
  const { showModal } = useModal();

  return () =>
    showModal({
      title: "Logout",
      content: "Are you sure you want to logout?",
      cancelText: "No",
      cancelColor: "gray",
      confirmText: "Yes",
      confirmColor: "red",
      onConfirm: endSession,
    });
};
