import { useModal } from "@/providers/modal.providers";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/authStore";

/** Minta konfirmasi, lalu akhiri sesi di server dan di browser. */
export const useConfirmLogout = () => {
  const { showModal } = useModal();

  const endSession = () => {
    const { token, logout } = useAuthStore.getState();

    // Sesi di browser tetap diakhiri walaupun server tidak bisa dihubungi.
    if (token) authService.logout(token).catch(() => undefined);
    logout();
  };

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
