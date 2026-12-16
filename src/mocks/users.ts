import type { User } from "@/types/user.types";
import { MOCK_ACCOUNTS } from "./accounts";

const FIRST_NAMES = ["Andi", "Budi", "Citra", "Dewi", "Eko", "Fitri", "Gilang", "Hana", "Indra"];
const LAST_NAMES = ["Pratama", "Santoso", "Lestari", "Wijaya", "Nugroho", "Permata", "Saputra"];
const USER_ROLES: User["role"][] = ["viewer", "editor", "viewer", "admin"];

/** Akun login ditambah 63 user tetap, supaya pagination, pencarian, dan sorting bisa dicoba. */
const createUsers = (): User[] => {
  const people = Array.from({ length: 63 }, (_, index) => {
    const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
    const lastName = LAST_NAMES[index % LAST_NAMES.length];

    return {
      name: `${firstName} ${lastName}`,
      email: `${firstName}.${lastName}@example.com`.toLowerCase(),
      role: USER_ROLES[index % USER_ROLES.length]!,
    };
  });

  return [...MOCK_ACCOUNTS, ...people].map(({ name, email, role }, index) => ({
    id: index + 1,
    name,
    email,
    role,
    status: index % 5 === 4 ? "inactive" : "active",
    join_date: `2026-${String((index % 12) + 1).padStart(2, "0")}-15`,
    score: 50 + ((index * 7) % 50),
  }));
};

/** Perubahan dari tambah, edit, dan hapus hanya bertahan sampai halaman di-refresh. */
export let mockUsers = createUsers();

export const setMockUsers = (users: User[]) => {
  mockUsers = users;
};

export const resetMockUsers = () => setMockUsers(createUsers());
