import type { NavChild, NavGroup } from "@/components/layouts/Sidebar";
import { DEFAULT_ROLE_PERMISSIONS, type Permission } from "@/config/permissions";
import { ROLE_LABELS, ROLES, type AuthUser, type Role } from "@/types/auth.types";

/**
 * Tingkat role user. Role buatan sendiri, kosong, atau tidak dikenal dianggap setingkat `viewer`,
 * supaya kesalahan data tidak pernah memberi akses lebih.
 *
 * Jika backend mengirim bentuk lain (mis. `roles: [{ name }]`), cukup ubah di sini.
 */
export const getUserRole = (user: { role?: string } | null | undefined): Role =>
  ROLES.find((role) => role === user?.role) ?? "viewer";

/** Nama role untuk ditampilkan. `content-writer` menjadi "Content Writer". */
export const getRoleLabel = (role: string): string =>
  (ROLE_LABELS as Record<string, string>)[role] ??
  role
    .split(/[-_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export interface Access {
  role: Role;
  /** `true` jika punya izinnya, atau semua izinnya jika berupa daftar. */
  can: (permission: Permission | readonly Permission[]) => boolean;
}

/** Superadmin selalu boleh semuanya, supaya tidak ada yang bisa mengunci dirinya sendiri. */
export const getAccess = (user: Partial<Pick<AuthUser, "role" | "permissions">> | null | undefined): Access => {
  const role = getUserRole(user);
  if (role === "superadmin") return { role, can: () => true };

  const permissions = new Set<string>(user ? user.permissions ?? DEFAULT_ROLE_PERMISSIONS[role] : []);
  return { role, can: (needed) => [needed].flat().every((permission) => permissions.has(permission)) };
};

/** Tanpa daftar role berarti terbuka untuk semua user yang login. */
export const hasAccess = (roles: Role[] | undefined, userRole: Role): boolean =>
  !roles?.length || roles.includes(userRole);

/** `true` jika role setingkat atau lebih tinggi dari `minRole`, mis. admin memenuhi `minRole` editor. */
export const isRoleAtLeast = (userRole: Role, minRole: Role): boolean =>
  ROLES.indexOf(userRole) <= ROLES.indexOf(minRole);

/** Role yang boleh diberikan user ini ke user lain: setingkat atau di bawahnya. */
export const getAssignableRoles = (userRole: Role): Role[] => ROLES.slice(ROLES.indexOf(userRole));

/** User tidak boleh mengelola user dengan role yang lebih tinggi. */
export const canManageRole = (userRole: Role, targetRole: string): boolean =>
  isRoleAtLeast(userRole, getUserRole({ role: targetRole }));

type MenuRule = Pick<NavChild, "roles" | "permission">;

export const canSeeMenu = ({ roles, permission }: MenuRule, access: Access): boolean =>
  hasAccess(roles, access.role) && (!permission || access.can(permission));

/** Setiap halaman di menu beserta aturan miliknya dan semua induknya. */
const getPathRules = (
  items: NavChild[],
  parentRules: MenuRule[] = []
): { path?: string; permission?: Permission; rules: MenuRule[] }[] =>
  items.flatMap(({ path, roles, permission, children = [] }) => {
    const rules = [...parentRules, { roles, permission }];
    return [{ path, permission, rules }, ...getPathRules(children, rules)];
  });

/** Halaman tambah dan edit butuh izin yang sesuai, bukan hanya izin melihat. */
const getPagePermission = (menuPermission: Permission | undefined, subPath: string) => {
  const module = menuPermission?.match(/^(.+)\.view$/)?.[1];
  const action = subPath.match(/^\/(create|update)(\/|$)/)?.[1];
  return module && action ? (`${module}.${action}` as Permission) : undefined;
};

/**
 * Hak akses halaman mengikuti `permission` dan `roles` pada menu sidebar, termasuk halaman turunannya:
 * `/tags/list` mengikuti menu `/tags`, `/tags/create` juga butuh `tags.create`, dan `/tags/update/7` juga
 * butuh `tags.update`. Halaman yang tidak ada di menu terbuka untuk semua user yang login.
 */
export const canAccessPath = (navGroups: NavGroup[], pathname: string, access: Access): boolean => {
  const entries = getPathRules(navGroups.flatMap((group) => group.items));

  const [match] = entries
    .filter(({ path }) => path && (pathname === path || pathname.startsWith(`${path}/`)))
    .sort((a, b) => b.path!.length - a.path!.length);

  if (!match) return true;

  const pagePermission = getPagePermission(match.permission, pathname.slice(match.path!.length));
  return match.rules.every((rule) => canSeeMenu(rule, access)) && (!pagePermission || access.can(pagePermission));
};
