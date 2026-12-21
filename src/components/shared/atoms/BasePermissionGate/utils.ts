import { ROLE_LABELS, ROLES, type AuthUser, type Role } from "@/types/auth.types";
import { hasAccess, isRoleAtLeast } from "@/utils/access.utils";

export interface AccessContext {
  /** Role yang diperiksa: role user yang login, atau `userRole` jika diisi. */
  role: Role;
  /** User yang login, atau `null`. */
  user: AuthUser | null;
  isAuthenticated: boolean;
}

/**
 * Aturan akses. Semua aturan yang diisi harus terpenuhi (AND). Tanpa aturan berarti boleh.
 */
export interface AccessRule {
  /** Hanya role ini yang boleh, mis. `["superadmin", "admin"]`. */
  roles?: readonly Role[];
  /** Role minimal sesuai urutan `ROLES`, mis. `"editor"` berarti editor, admin, dan superadmin. */
  minRole?: Role;
  /** Role ini tidak boleh, mis. `["viewer"]`. */
  exceptRoles?: readonly Role[];
  /** Syarat tambahan, mis. `({ user }) => user?.id === post.authorId` atau hasil `canEdit(user)`. */
  allow?: boolean | ((context: AccessContext) => boolean);
  /** Wajib login. Default: `false`, karena gate biasanya dipakai di halaman yang sudah terlindungi. */
  requireAuth?: boolean;
}

/** Periksa aturan akses terhadap role dan user. */
export const checkAccess = (rule: AccessRule, context: AccessContext): boolean => {
  const { roles, minRole, exceptRoles, allow, requireAuth = false } = rule;
  if (requireAuth && !context.isAuthenticated) return false;
  if (!hasAccess(roles ? [...roles] : undefined, context.role)) return false;
  if (minRole && !isRoleAtLeast(context.role, minRole)) return false;
  if (exceptRoles?.includes(context.role)) return false;
  if (allow === undefined) return true;
  return typeof allow === "function" ? allow(context) : allow;
};

const joinLabels = (roles: readonly Role[]) => {
  const labels = roles.map((role) => ROLE_LABELS[role]);
  return labels.length > 1 ? `${labels.slice(0, -1).join(", ")} dan ${labels[labels.length - 1]}` : (labels[0] ?? "");
};

/**
 * Alasan singkat kenapa akses ditolak, untuk tooltip, mis. "Hanya untuk Admin ke atas".
 * Syarat `allow` tidak bisa dijelaskan otomatis, jadi kembali ke kalimat umum.
 */
export const getDeniedReason = (rule: AccessRule, context?: AccessContext): string => {
  if (rule.requireAuth && context && !context.isAuthenticated) return "Silakan login terlebih dahulu";
  if (rule.minRole && (!context || !isRoleAtLeast(context.role, rule.minRole))) {
    return rule.minRole === ROLES[0]
      ? `Hanya untuk ${ROLE_LABELS[rule.minRole]}`
      : `Hanya untuk ${ROLE_LABELS[rule.minRole]} ke atas`;
  }
  if (rule.roles?.length && (!context || !rule.roles.includes(context.role))) {
    return `Hanya untuk ${joinLabels(rule.roles)}`;
  }
  if (rule.exceptRoles?.length && (!context || rule.exceptRoles.includes(context.role))) {
    return `Tidak tersedia untuk ${joinLabels(rule.exceptRoles)}`;
  }
  return "Anda tidak punya akses";
};
