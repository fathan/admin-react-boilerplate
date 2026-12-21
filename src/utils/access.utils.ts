import type { NavGroup } from "@/components/layouts/Sidebar";
import { ROLES, type Role } from "@/types/auth.types";

/**
 * Role dari user yang login. Role yang kosong atau tidak dikenal dianggap `viewer`,
 * supaya kesalahan data tidak pernah memberi akses lebih.
 *
 * Jika backend mengirim bentuk lain (mis. `roles: [{ name }]`), cukup ubah di sini.
 */
export const getUserRole = (user: { role?: string } | null | undefined): Role =>
  ROLES.find((role) => role === user?.role) ?? "viewer";

/** Tanpa daftar role berarti terbuka untuk semua user yang login. */
export const hasAccess = (roles: Role[] | undefined, userRole: Role): boolean =>
  !roles?.length || roles.includes(userRole);

/** `true` jika role setingkat atau lebih tinggi dari `minRole`, mis. admin memenuhi `minRole` editor. */
export const isRoleAtLeast = (userRole: Role, minRole: Role): boolean =>
  ROLES.indexOf(userRole) <= ROLES.indexOf(minRole);

/** Role yang boleh diberikan user ini ke user lain: setingkat atau di bawahnya. */
export const getAssignableRoles = (userRole: Role): Role[] => ROLES.slice(ROLES.indexOf(userRole));

/** User tidak boleh mengelola user dengan role yang lebih tinggi. */
export const canManageRole = (userRole: Role, targetRole: Role): boolean =>
  getAssignableRoles(userRole).includes(targetRole);

/**
 * Hak akses halaman mengikuti `roles` pada menu sidebar, termasuk halaman turunannya:
 * `/users/update/7` mengikuti menu `/users`. Halaman yang tidak ada di menu terbuka
 * untuk semua user yang login.
 */
export const canAccessPath = (navGroups: NavGroup[], pathname: string, userRole: Role): boolean => {
  const entries = navGroups
    .flatMap((group) => group.items)
    .flatMap((item) => [
      { path: item.path, roles: [item.roles] },
      ...(item.children ?? []).map((child) => ({ path: child.path, roles: [item.roles, child.roles] })),
    ]);

  const [match] = entries
    .filter(({ path }) => path && (pathname === path || pathname.startsWith(`${path}/`)))
    .sort((a, b) => b.path!.length - a.path!.length);

  return !match || match.roles.every((roles) => hasAccess(roles, userRole));
};
