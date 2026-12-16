import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.stubEnv("VITE_API_URL", "http://mock.test/api");

// Diimpor setelah env di-stub, karena `api` dan handlers membaca VITE_API_URL saat dimuat.
const { startMockApi } = await import(".");
const { MOCK_ACCOUNTS, MOCK_PASSWORD } = await import("./accounts");
const { authService } = await import("@/services/auth.service");
const { userService } = await import("@/services/user.service");
const { formComplexService } = await import("@/services/form-complex.service");
const { useAuthStore } = await import("@/stores/authStore");

const signIn = async () => {
  const { data } = await authService.login({ email: MOCK_ACCOUNTS[0]!.email, password: MOCK_PASSWORD });
  useAuthStore.getState().setAuth(data.token, data.user);
};

describe("startMockApi", () => {
  beforeAll(() => {
    vi.spyOn(console, "info").mockImplementation(() => undefined);
    startMockApi();
  });

  beforeEach(() => useAuthStore.getState().logout());

  afterAll(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("serves the app services through the real API client", async () => {
    await signIn();

    const users = await userService.list({ page: 1, per_page: 10 });

    expect(users.data.data).toHaveLength(10);
  });

  it("passes server messages through the API error interceptor", async () => {
    await expect(authService.login({ email: "x@example.com", password: "x" })).rejects.toMatchObject({
      status: 401,
      message: "Email atau password salah",
    });
  });

  it("keeps the session when an endpoint is not mocked", async () => {
    await signIn();

    await expect(formComplexService.getOptions()).rejects.toMatchObject({ status: 501 });
    expect(useAuthStore.getState().token).not.toBeNull();
  });
});
