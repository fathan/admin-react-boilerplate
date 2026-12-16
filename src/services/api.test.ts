import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { useAuthStore } from "@/stores/authStore";
import { api } from "./api";
import { authService } from "./auth.service";

const user = { id: 1, name: "Admin", email: "admin@example.com", role: "admin" as const };
const originalAdapter = api.defaults.adapter;
let lastConfig: InternalAxiosRequestConfig;

const respondWith = (status: number, beforeRespond?: () => void) => {
  api.defaults.adapter = async (config) => {
    lastConfig = config;
    beforeRespond?.();
    const response = { data: { message: "Dari server" }, status, statusText: "", headers: {}, config };
    if (status >= 400) throw new AxiosError("failed", undefined, config, null, response);
    return response;
  };
};

describe("api session handling", () => {
  beforeEach(() => useAuthStore.getState().setAuth("token-a", user));

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    useAuthStore.getState().logout();
  });

  it("ends the session when the current token is rejected", async () => {
    respondWith(401);

    await expect(api.get("/cms/users")).rejects.toMatchObject({ message: "Dari server", status: 401 });
    expect(useAuthStore.getState().token).toBeNull();
  });

  it("keeps a newer session when an old request returns 401 late", async () => {
    respondWith(401, () => useAuthStore.getState().setAuth("token-b", user));

    await expect(api.get("/cms/users")).rejects.toMatchObject({ status: 401 });
    expect(useAuthStore.getState().token).toBe("token-b");
  });

  it("revokes the given token even though the local session is already cleared", async () => {
    respondWith(200);

    const request = authService.logout("token-a");
    useAuthStore.getState().logout();
    await request;

    expect(lastConfig.url).toBe("/cms/logout");
    expect(lastConfig.headers.Authorization).toBe("Bearer token-a");
  });
});
