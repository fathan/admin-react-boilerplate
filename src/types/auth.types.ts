/**
 * Role bawaan, urut dari tingkat tertinggi. Role buatan sendiri (mis. `kasir`) ditambahkan lewat halaman
 * Roles, dan dianggap setingkat `viewer`; yang boleh dilakukannya ditentukan oleh izinnya.
 */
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
  /** Role bawaan, atau nama role buatan sendiri. */
  role: string;
  /** Izin dari role-nya, mis. `["tags.view", "tags.create"]`. Kosong berarti memakai bawaan role. */
  permissions?: string[];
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
