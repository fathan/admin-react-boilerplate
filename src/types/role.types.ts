export interface RoleItem {
  id: number;
  /** Dibuat server dari `label`, dan tidak berubah setelahnya. Disimpan di `role` milik user. */
  name: string;
  label: string;
  description: string | null;
  permissions: string[];
  /** Bawaan aplikasi, tidak bisa dihapus. */
  is_system: boolean;
  users_count: number;
  created_at: string;
}

export interface CreateRolePayload {
  label: string;
  description: string | null;
  permissions: string[];
}

export type UpdateRolePayload = Partial<CreateRolePayload>;

/** Bentuk ringkas untuk pilihan role di form user. */
export type RoleOption = Pick<RoleItem, "name" | "label" | "permissions">;
