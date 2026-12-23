import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { AuthUser } from "@/types/auth.types";

const API_URL = "http://mock.test/api";
vi.stubEnv("VITE_API_URL", API_URL);

// Diimpor setelah env di-stub, karena handlers membaca VITE_API_URL saat dimuat.
const { handlers } = await import("./handlers");
const { MOCK_ACCOUNTS, MOCK_PASSWORD } = await import("./accounts");

const [superadmin, admin] = MOCK_ACCOUNTS as [AuthUser, AuthUser];

const server = setupServer(...handlers);

const login = (email: string, password: string) =>
  fetch(`${API_URL}/cms/authentication/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

const getUsers = async (query: string) => {
  const { data } = await (await login(superadmin.email, MOCK_PASSWORD)).json();
  const response = await fetch(`${API_URL}/cms/users?${query}`, {
    headers: { Authorization: `Bearer ${data.token}` },
  });
  return (await response.json()).data;
};

describe("mock API", () => {
  beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
  afterAll(() => {
    server.close();
    vi.unstubAllEnvs();
  });

  it("has one account per role", () => {
    expect(MOCK_ACCOUNTS.map((account) => account.role)).toEqual(["superadmin", "admin", "editor", "viewer"]);
  });

  it("signs in with a mock account", async () => {
    const response = await login(admin.email, MOCK_PASSWORD);
    const { data } = await response.json();

    expect(response.status).toBe(200);
    expect(data.token).toEqual(expect.any(String));
    expect(data.user).toEqual({ ...admin, permissions: expect.arrayContaining(["tags.delete"]) });
  });

  it("rejects a wrong password", async () => {
    const response = await login(admin.email, "salah");

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ message: expect.any(String) });
  });

  it("refuses actions the role has no permission for", async () => {
    const signIn = async (email: string) => (await (await login(email, MOCK_PASSWORD)).json()).data.token as string;
    const remove = async (email: string) =>
      fetch(`${API_URL}/cms/tags/1`, { method: "DELETE", headers: { Authorization: `Bearer ${await signIn(email)}` } });

    expect((await remove("viewer@example.com")).status).toBe(403);
    expect((await remove("admin@example.com")).status).toBe(200);
  });

  it("requires a session to list users", async () => {
    expect((await fetch(`${API_URL}/cms/users`)).status).toBe(401);
  });

  it("paginates, searches, and sorts users", async () => {
    const secondPage = await getUsers("page=2&per_page=10");
    expect(secondPage.data).toHaveLength(10);
    expect(secondPage.meta).toMatchObject({ current_page: 2, per_page: 10, from: 11, to: 20 });

    const target = secondPage.data[0];
    const found = await getUsers(`page=1&per_page=10&search=${encodeURIComponent(target.email)}`);
    expect(found.data).toEqual([target]);

    const sorted = await getUsers("page=1&per_page=50&sort_by=id&sort_dir=desc");
    expect(sorted.data[0].id).toBe(sorted.meta.total);
  });

  it("answers endpoints that are not mocked without ending the session", async () => {
    const response = await fetch(`${API_URL}/cms/apa-saja`);

    expect(response.status).toBe(501);
    expect((await response.json()).message).toContain("/cms/apa-saja");
  });
});
