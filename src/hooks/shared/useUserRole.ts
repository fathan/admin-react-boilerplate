import { useAuthStore } from "@/stores/authStore";
import { getUserRole } from "@/utils/access.utils";

/** Role user yang sedang login. */
export const useUserRole = () => useAuthStore((state) => getUserRole(state.user));
