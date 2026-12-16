import { ROLES, type AuthUser } from "@/types/auth.types";

/**
 * Akun untuk API tiruan (hanya development). Satu akun per role, dengan email
 * `<role>@example.com` dan password yang sama.
 */
export const MOCK_PASSWORD = "dev-only";

export const MOCK_ACCOUNTS: AuthUser[] = ROLES.map((role, index) => ({
  id: index + 1,
  name: `Dev ${role.charAt(0).toUpperCase()}${role.slice(1)}`,
  email: `${role}@example.com`,
  role,
}));
