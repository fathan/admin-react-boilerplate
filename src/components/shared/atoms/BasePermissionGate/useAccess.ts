import { useAuthStore } from "@/stores/authStore";
import type { Role } from "@/types/auth.types";
import { getAccess } from "@/utils/access.utils";

import { checkAccess, getDeniedReason, type AccessContext, type AccessRule } from "./utils";

export interface UseAccessOptions extends AccessRule {
  /** Role yang diperiksa. Izinnya memakai bawaan role itu. Default: user yang login. */
  userRole?: Role;
}

export interface AccessResult extends AccessContext {
  allowed: boolean;
  /** Alasan singkat jika ditolak, mis. "Hanya untuk Admin ke atas". `undefined` jika diizinkan. */
  reason: string | undefined;
}

/**
 * Periksa akses user yang login terhadap aturan izin dan role. Ikut berubah saat user login, logout, atau ganti role.
 * Hanya mengatur tampilan; backend tetap wajib memeriksa hak akses di setiap endpoint.
 */
export function useAccess({ userRole, ...rule }: UseAccessOptions = {}): AccessResult {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.token !== null);

  const context: AccessContext = { ...getAccess(userRole ? { role: userRole } : user), user, isAuthenticated };
  const allowed = checkAccess(rule, context);

  return { ...context, allowed, reason: allowed ? undefined : getDeniedReason(rule, context) };
}
