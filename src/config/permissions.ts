import type { Role } from "@/types/auth.types";

const CRUD = ["view", "create", "update", "delete"] as const;

export const ACTION_LABELS = {
  view: "View",
  create: "Create",
  update: "Edit",
  delete: "Delete",
  approve: "Approve",
  export: "Export",
};

export type PermissionAction = keyof typeof ACTION_LABELS;

interface PermissionModule {
  /** Sama dengan path halamannya, mis. `"tags"` untuk `/tags`. */
  key: string;
  label: string;
  actions: readonly PermissionAction[];
  /** Tidak diberikan ke admin secara bawaan, karena menyangkut keamanan atau sistem. */
  isRestricted?: boolean;
}

/**
 * Semua izin di aplikasi. Setiap izin ditulis `<modul>.<tindakan>`, mis. `"tags.delete"`.
 * Samakan dengan nama izin di backend.
 */
export const PERMISSION_MODULES = [
  { key: "posts", label: "Posts", actions: CRUD },
  { key: "pages", label: "Pages", actions: CRUD },
  { key: "categories", label: "Categories", actions: CRUD },
  { key: "tags", label: "Tags", actions: CRUD },
  { key: "comments", label: "Comments", actions: ["view", "update", "delete"] },
  { key: "media", label: "Media", actions: ["view", "create", "delete"] },
  { key: "pos", label: "Point of Sale", actions: ["view", "create", "update"] },
  // make:module menambahkan izin di atas baris ini
  { key: "users", label: "Users", actions: CRUD },
  { key: "visitors", label: "Visitors", actions: ["view"], isRestricted: true },
  { key: "roles", label: "Roles", actions: CRUD, isRestricted: true },
  { key: "menus", label: "Menus", actions: CRUD, isRestricted: true },
  { key: "log-activity", label: "Log activity", actions: ["view"], isRestricted: true },
] as const satisfies readonly PermissionModule[];

type ModuleDefinition = (typeof PERMISSION_MODULES)[number];

/** Salah ketik nama izin langsung ketahuan saat typecheck. */
export type Permission = { [M in ModuleDefinition as M["key"]]: `${M["key"]}.${M["actions"][number]}` }[ModuleDefinition["key"]];

const getPermissions = (modules: readonly PermissionModule[]) =>
  modules.flatMap(({ key, actions }) => actions.map((action) => `${key}.${action}` as Permission));

export const ALL_PERMISSIONS = getPermissions(PERMISSION_MODULES);

/** Dipakai jika backend belum mengirim `permissions` untuk user yang login. */
export const DEFAULT_ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  superadmin: ALL_PERMISSIONS,
  admin: getPermissions((PERMISSION_MODULES as readonly PermissionModule[]).filter(({ isRestricted }) => !isRestricted)),
  editor: ["comments.view", "media.view"],
  viewer: ["comments.view", "media.view"],
};
