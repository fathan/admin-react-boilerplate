import { delay, http } from "msw";

import type { AuthUser, RegisterPayload } from "@/types/auth.types";
import type { CreateUserPayload, UpdateUserPayload, User } from "@/types/user.types";
import { MOCK_ACCOUNTS } from "./accounts";
import { getAccount, getPassword, profileHandlers } from "./profile";
import { roleHandlers } from "./roles";
import { API_URL, failure, paginate, success, TOKEN_PREFIX, withSession } from "./helpers";
import { mockUsers, setMockUsers } from "./users";
import { tagsMock } from "./tags";
import { posHandlers } from "./pos";
import { uploadHandlers } from "./uploads";
import { postsMock } from "./posts";
import { pagesMock } from "./pages";
import { categoriesMock } from "./categories";
// make:module menambahkan import di atas baris ini

/** Akun dari halaman register. Hilang saat halaman dimuat ulang. */
const registeredAccounts: { user: AuthUser; password: string }[] = [];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const findUser = (id: unknown) => mockUsers.find((user) => user.id === Number(id));

const isEmailTaken = (email: string | undefined, exceptId?: number) =>
  mockUsers.some((user) => user.email === email && user.id !== exceptId);

const userNotFound = () => failure(404, "User not found.");
const emailTaken = () =>
  failure(422, "The email has already been taken.", { email: ["The email has already been taken."] });

// ─── Handlers ─────────────────────────────────────────────────────────────────

export const handlers = [
  http.post(`${API_URL}/cms/authentication/login`, async ({ request }) => {
    await delay();

    const { email, password } = (await request.json()) as { email: string; password: string };
    const account = [
      ...MOCK_ACCOUNTS.map(({ id }) => ({ user: getAccount(id), password: getPassword(id) })),
      ...registeredAccounts,
    ].find(({ user }) => user.email === email);
    const user = account?.user;

    if (!user || password !== account.password) return failure(401, "Email atau password salah");

    return success({ token: `${TOKEN_PREFIX}${user.role}`, user });
  }),

  http.post(`${API_URL}/cms/authentication/register`, async ({ request }) => {
    await delay();

    const { name, email, password } = (await request.json()) as RegisterPayload;
    const isTaken = [...MOCK_ACCOUNTS, ...registeredAccounts.map(({ user }) => user)].some(
      (user) => user.email === email
    );
    if (isTaken || isEmailTaken(email)) return emailTaken();

    registeredAccounts.push({ user: { id: 1000 + registeredAccounts.length, name, email, role: "viewer" }, password });
    return success(null, "Akun berhasil dibuat", 201);
  }),

  http.post(`${API_URL}/cms/authentication/forgot-password`, async () => {
    await delay();
    return success(null, "Link dikirim jika email terdaftar");
  }),

  http.post(`${API_URL}/cms/logout`, () => success(null, "Logout berhasil")),

  http.get(
    `${API_URL}/cms/users`,
    withSession(({ request }) => success(paginate(request, mockUsers, ["name", "email"])), ["users.view"])
  ),

  http.get(
    `${API_URL}/cms/users/:id`,
    withSession(({ params }) => {
      const user = findUser(params["id"]);
      return user ? success(user) : userNotFound();
    }, ["users.view"])
  ),

  http.post(
    `${API_URL}/cms/users`,
    withSession(async ({ request }) => {
      const isFormData = request.headers.get("Content-Type")?.includes("multipart/form-data");
      const body = isFormData ? Object.fromEntries(await request.formData()) : await request.json();
      const { name, email, role, status = "active" } = body as unknown as CreateUserPayload;

      if (isEmailTaken(email)) return emailTaken();

      const user: User = {
        id: Math.max(0, ...mockUsers.map(({ id }) => id)) + 1,
        name,
        email,
        role: role as User["role"],
        status,
        join_date: new Date().toISOString().slice(0, 10),
        score: 0,
      };
      setMockUsers([user, ...mockUsers]);

      return success(user, "User created", 201);
    }, ["users.create"])
  ),

  http.put(
    `${API_URL}/cms/users/:id`,
    withSession(async ({ params, request }) => {
      const user = findUser(params["id"]);
      if (!user) return userNotFound();

      const { name, email, role, status } = (await request.json()) as UpdateUserPayload;
      if (isEmailTaken(email, user.id)) return emailTaken();

      const updated: User = {
        ...user,
        name: name ?? user.name,
        email: email ?? user.email,
        role: (role ?? user.role) as User["role"],
        status: status ?? user.status,
      };
      setMockUsers(mockUsers.map((item) => (item.id === user.id ? updated : item)));

      return success(updated, "User updated");
    }, ["users.update"])
  ),

  http.delete(
    `${API_URL}/cms/users/:id`,
    withSession(({ params }) => {
      const user = findUser(params["id"]);
      if (!user) return userNotFound();

      setMockUsers(mockUsers.filter(({ id }) => id !== user.id));
      return success(null, "User deleted");
    }, ["users.delete"])
  ),

  ...tagsMock.handlers,
  ...profileHandlers,
  ...roleHandlers,
  ...posHandlers,
  ...uploadHandlers,
  ...postsMock.handlers,
  ...pagesMock.handlers,
  ...categoriesMock.handlers,
  // make:module menambahkan API tiruan di atas baris ini

  // Jangan diteruskan ke backend asli: token tiruan akan dijawab 401 dan sesi berakhir.
  http.all(`${API_URL}/*`, ({ request }) => {
    const path = request.url.replace(API_URL, "").split("?")[0];
    return failure(501, `${request.method} ${path} belum ada di API tiruan (src/mocks/handlers.ts)`);
  }),
];
