import { beforeEach, describe, expect, it } from "vitest";

import { useAuthStore } from "@/stores/authStore";
import { queryClient } from "./queryClient";

const user = { id: 1, name: "Admin", email: "admin@example.com", role: "admin" as const };

describe("queryClient", () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
    queryClient.clear();
  });

  it("drops cached data when the session ends", () => {
    useAuthStore.getState().setAuth("token-a", user);
    queryClient.setQueryData(["users"], ["rahasia"]);

    useAuthStore.getState().logout();

    expect(queryClient.getQueryData(["users"])).toBeUndefined();
  });

  it("drops cached data when another user takes over the session", () => {
    useAuthStore.getState().setAuth("token-a", user);
    queryClient.setQueryData(["users"], ["rahasia"]);

    useAuthStore.getState().setAuth("token-b", { ...user, id: 2 });

    expect(queryClient.getQueryData(["users"])).toBeUndefined();
  });
});
