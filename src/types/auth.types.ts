/** Urut dari hak akses tertinggi ke terendah. Samakan dengan role di backend. */
export const ROLES = ["superadmin", "admin", "editor", "viewer"] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  superadmin: "Superadmin",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

/** User yang sedang login, sesuai `data.user` dari respons login. */
export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface LoginPayload {
  email: string;
  password: string;
}

/** Isi `data` dari respons login. */
export interface LoginResult {
  token: string;
  user: AuthUser;
}
