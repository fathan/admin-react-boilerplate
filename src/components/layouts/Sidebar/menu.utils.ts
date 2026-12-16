import type { ElementType } from "react";

import type { Role } from "@/types/auth.types";
import { hasAccess } from "@/utils/access.utils";
import type { NavGroup } from ".";

export interface MenuPage {
  label: string;
  path: string;
  icon?: ElementType;
  /** Judul grup di sidebar. */
  group?: string;
  /** Label menu induk, untuk halaman di dalam submenu. */
  parent?: string;
}

/** Semua halaman di menu yang boleh dibuka role ini, dalam satu daftar datar. */
export const getMenuPages = (navGroups: NavGroup[], userRole: Role): MenuPage[] =>
  navGroups.flatMap(({ title, items }) =>
    items
      .filter((item) => hasAccess(item.roles, userRole))
      .flatMap(({ label, path, icon, children = [] }) => [
        ...(path ? [{ label, path, icon, group: title }] : []),
        ...children
          .filter((child) => hasAccess(child.roles, userRole))
          .map((child) => ({
            label: child.label,
            path: child.path,
            icon: child.icon ?? icon,
            group: title,
            parent: label,
          })),
      ])
  );

/**
 * Path menu untuk halaman yang sedang dibuka. Jika beberapa cocok, yang paling spesifik
 * dipilih: `/posts/create` menandai "Create Post" saja, bukan "All Posts" juga.
 */
export const getActiveMenuPath = (pages: MenuPage[], pathname: string): string | undefined =>
  pages
    .map(({ path }) => path)
    .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0];
