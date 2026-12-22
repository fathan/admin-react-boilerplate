import type { ElementType } from "react";

import type { Role } from "@/types/auth.types";
import { hasAccess } from "@/utils/access.utils";
import type { NavChild, NavGroup } from ".";

export interface MenuPage {
  label: string;
  path: string;
  icon?: ElementType;
  /** Judul grup di sidebar. Untuk submenu bertingkat: jejak menu induknya, mis. `Docs / Button`. */
  group?: string;
  /** Label menu induk, untuk halaman di dalam submenu. */
  parent?: string;
}

/** Menu yang boleh dilihat role ini di semua tingkat. Induk tanpa isi ikut dibuang. */
export const getVisibleItems = <T extends NavChild>(items: T[], userRole: Role): T[] =>
  items
    .filter((item) => hasAccess(item.roles, userRole))
    .map((item) =>
      item.children ? { ...item, children: getVisibleItems(item.children, userRole) } : item
    )
    .filter((item) => item.path || item.children?.length);

/** `true` jika halaman aktif ada di dalam menu ini, di tingkat mana pun. */
export const hasActivePage = (items: NavChild[], activePath: string | undefined): boolean =>
  activePath !== undefined &&
  items.some(({ path, children = [] }) => path === activePath || hasActivePage(children, activePath));

const flattenPages = (
  items: NavChild[],
  title: string | undefined,
  parents: string[] = [],
  parentIcon?: ElementType
): MenuPage[] =>
  items.flatMap(({ label, path, icon = parentIcon, children = [] }) => [
    ...(path
      ? [
          {
            label,
            path,
            icon,
            group: parents.length > 1 ? parents.join(" / ") : title,
            parent: parents[parents.length - 1],
          },
        ]
      : []),
    ...flattenPages(children, title, [...parents, label], icon),
  ]);

/** Semua halaman di menu yang boleh dibuka role ini, dalam satu daftar datar. */
export const getMenuPages = (navGroups: NavGroup[], userRole: Role): MenuPage[] =>
  navGroups.flatMap(({ title, items }) =>
    flattenPages(getVisibleItems(items, userRole), title)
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
