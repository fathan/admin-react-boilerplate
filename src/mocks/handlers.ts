import { delay, http, HttpResponse, type HttpResponseResolver } from "msw";

import type { ApiError, ApiResponse, PaginatedData } from "@/types/api.types";
import type { AuthUser, RegisterPayload } from "@/types/auth.types";
import type { CreateUserPayload, UpdateUserPayload, User } from "@/types/user.types";
import { MOCK_ACCOUNTS, MOCK_PASSWORD } from "./accounts";
import { mockUsers, setMockUsers } from "./users";

const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_PREFIX = "mock-token-";

/** Akun dari halaman register. Hilang saat halaman dimuat ulang. */
const registeredAccounts: { user: AuthUser; password: string }[] = [];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const success = <T>(data: T, message = "OK", status = 200) =>
  HttpResponse.json<ApiResponse<T>>({ success: true, message, data }, { status });

const failure = (status: number, message: string, errors?: ApiError["errors"]) =>
  HttpResponse.json({ message, errors }, { status });

/** Endpoint yang butuh login. */
const withSession = (resolver: HttpResponseResolver): HttpResponseResolver => async (info) => {
  await delay();

  const isSignedIn = MOCK_ACCOUNTS.some(
    ({ role }) => info.request.headers.get("Authorization") === `Bearer ${TOKEN_PREFIX}${role}`
  );

  return isSignedIn ? resolver(info) : failure(401, "Unauthenticated.");
};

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
      ...MOCK_ACCOUNTS.map((user) => ({ user, password: MOCK_PASSWORD })),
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
    withSession(({ request }) => {
      const params = new URL(request.url).searchParams;
      const page = Number(params.get("page") ?? 1);
      const perPage = Number(params.get("per_page") ?? 10);
      const search = params.get("search")?.toLowerCase() ?? "";
      const sortBy = params.get("sort_by") as keyof User | null;
      const direction = params.get("sort_dir") === "desc" ? -1 : 1;

      const role = params.get("role");
      const status = params.get("status");
      const joinedFrom = params.get("join_date_from");
      const joinedTo = params.get("join_date_to");

      const matches = mockUsers.filter(
        (user) =>
          `${user.name} ${user.email}`.toLowerCase().includes(search) &&
          (!role || user.role === role) &&
          (!status || user.status === status) &&
          (!joinedFrom || user.join_date >= joinedFrom) &&
          (!joinedTo || user.join_date <= joinedTo)
      );

      if (sortBy) {
        matches.sort(
          (a, b) => direction * String(a[sortBy]).localeCompare(String(b[sortBy]), "id", { numeric: true })
        );
      }

      const start = (page - 1) * perPage;
      const data = matches.slice(start, start + perPage);

      return success<PaginatedData<User>>({
        data,
        meta: {
          current_page: page,
          from: data.length ? start + 1 : 0,
          last_page: Math.max(1, Math.ceil(matches.length / perPage)),
          per_page: perPage,
          to: start + data.length,
          total: matches.length,
        },
        links: { first: "", last: "", prev: null, next: null },
      });
    })
  ),

  http.get(
    `${API_URL}/cms/users/:id`,
    withSession(({ params }) => {
      const user = findUser(params["id"]);
      return user ? success(user) : userNotFound();
    })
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
    })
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
    })
  ),

  http.delete(
    `${API_URL}/cms/users/:id`,
    withSession(({ params }) => {
      const user = findUser(params["id"]);
      if (!user) return userNotFound();

      setMockUsers(mockUsers.filter(({ id }) => id !== user.id));
      return success(null, "User deleted");
    })
  ),

  // Jangan diteruskan ke backend asli: token tiruan akan dijawab 401 dan sesi berakhir.
  http.all(`${API_URL}/*`, ({ request }) => {
    const path = request.url.replace(API_URL, "").split("?")[0];
    return failure(501, `${request.method} ${path} belum ada di API tiruan (src/mocks/handlers.ts)`);
  }),
];
