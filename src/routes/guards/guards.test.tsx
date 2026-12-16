import { act, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders } from "@/test/test-utils";
import type { Role } from "@/types/auth.types";
import AppUnsavedChangesGuard from "@/components/shared/organisms/AppUnsavedChangesGuard";
import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

const signIn = (role: Role) =>
  useAuthStore.getState().setAuth("token", { id: 1, name: "User", email: "user@example.com", role });

const renderAt = (path: string) => {
  const router = createMemoryRouter(
    [
      { element: <GuestRoute />, children: [{ path: "/auth/login", element: <p>Halaman login</p> }] },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <RoleRoute />,
            children: [
              { path: "/", element: <p>Beranda</p> },
              { path: "/users/list", element: <p>Daftar user</p> },
              { path: "/roles/list", element: <p>Daftar role</p> },
              { path: "/form", element: <AppUnsavedChangesGuard when /> },
            ],
          },
        ],
      },
    ],
    { initialEntries: [path] }
  );

  renderWithProviders(<RouterProvider router={router} />);
  return router;
};

describe("route guards", () => {
  beforeEach(() => useAuthStore.getState().logout());

  it("sends visitors without a session to the login page", () => {
    renderAt("/users/list");

    expect(screen.getByText("Halaman login")).toBeInTheDocument();
    expect(screen.queryByText("Daftar user")).not.toBeInTheDocument();
  });

  it("returns to the requested page after signing in", () => {
    const router = renderAt("/users/list?page=2");

    act(() => signIn("admin"));

    expect(screen.getByText("Daftar user")).toBeInTheDocument();
    expect(router.state.location.search).toBe("?page=2");
  });

  it("goes home after signing in when the requested page is off limits", () => {
    renderAt("/roles/list");

    act(() => signIn("viewer"));

    expect(screen.getByText("Beranda")).toBeInTheDocument();
  });

  it("can always sign out, even with unsaved changes", () => {
    signIn("admin");
    renderAt("/form");

    act(() => useAuthStore.getState().logout());

    expect(screen.getByText("Halaman login")).toBeInTheDocument();
  });

  it("keeps signed-in users away from the login page", () => {
    signIn("viewer");
    renderAt("/auth/login");

    expect(screen.getByText("Beranda")).toBeInTheDocument();
  });

  it("blocks pages outside the user role", () => {
    signIn("admin");
    renderAt("/roles/list");

    expect(screen.queryByText("Daftar role")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Akses ditolak" })).toBeInTheDocument();
  });

  it("opens pages allowed for the user role", () => {
    signIn("superadmin");
    renderAt("/roles/list");

    expect(screen.getByText("Daftar role")).toBeInTheDocument();
  });
});
