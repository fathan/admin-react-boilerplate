import { DEFAULT_ROLE_PERMISSIONS } from "@/config/permissions";
import { ROLE_LABELS, ROLES, type Role } from "@/types/auth.types";
import type { RoleItem } from "@/types/role.types";

export type MockRole = Omit<RoleItem, "users_count">;

const DESCRIPTIONS: Record<Role, string> = {
  superadmin: "Full access, including roles and system settings.",
  admin: "Manages content and users.",
  editor: "Reviews comments and media.",
  viewer: "Can only look around.",
};

const createRoles = (): MockRole[] => [
  ...ROLES.map((name, index) => ({
    id: index + 1,
    name,
    label: ROLE_LABELS[name],
    description: DESCRIPTIONS[name],
    permissions: [...DEFAULT_ROLE_PERMISSIONS[name]],
    is_system: true,
    created_at: "2026-01-05T03:00:00.000Z",
  })),
  {
    id: ROLES.length + 1,
    name: "content-writer",
    label: "Content Writer",
    description: "Writes posts and uploads images, but cannot delete anything.",
    permissions: ["posts.view", "posts.create", "posts.update", "tags.view", "media.view", "media.create"],
    is_system: false,
    created_at: "2026-03-12T03:00:00.000Z",
  },
];

/** Perubahan hanya bertahan sampai halaman di-refresh. */
export let mockRoles = createRoles();

export const setMockRoles = (roles: MockRole[]) => {
  mockRoles = roles;
};

export const resetMockRoles = () => setMockRoles(createRoles());

export const getMockPermissions = (roleName: string) => mockRoles.find(({ name }) => name === roleName)?.permissions ?? [];
