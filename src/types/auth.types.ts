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
  /** URL foto profil. Kosong berarti memakai inisial. */
  avatar_url?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

/** Isi `data` dari respons login. */
export interface LoginResult {
  token: string;
  user: AuthUser;
}
