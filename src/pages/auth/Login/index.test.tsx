import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Toaster, toaster } from "@/components/ui/toaster";
import GuestRoute from "@/routes/guards/GuestRoute";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders } from "@/test/test-utils";
import Login from ".";

vi.mock("@/services/auth.service", () => ({ authService: { login: vi.fn() } }));
vi.mock("@/utils/global.utils", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/utils/global.utils")>()),
  sleep: () => Promise.resolve(),
}));

const user = { id: 1, name: "Admin", email: "admin@example.com", role: "admin" as const };

const submitLogin = async () => {
  const router = createMemoryRouter(
    [
      { element: <GuestRoute />, children: [{ path: "/auth/login", element: <Login /> }] },
      { path: "/", element: <p>Beranda</p> },
    ],
    { initialEntries: ["/auth/login"] }
  );

  renderWithProviders(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );

  await userEvent.type(screen.getByPlaceholderText(/usermail/), "admin@example.com");
  await userEvent.type(screen.getByPlaceholderText("••••••••"), "rahasia");
  await userEvent.click(screen.getByRole("button", { name: "Login" }));
};

describe("Login", () => {
  beforeEach(() => {
    vi.mocked(authService.login).mockReset();
    toaster.remove(); // toaster bersifat global, jadi toast tes sebelumnya harus dibuang
    useAuthStore.getState().logout();
  });

  it("stores the session and leaves the login page", async () => {
    vi.mocked(authService.login).mockResolvedValue({ success: true, message: "", data: { token: "token-a", user } });

    await submitLogin();

    expect(await screen.findByText("Beranda")).toBeInTheDocument();
    expect(useAuthStore.getState()).toMatchObject({ token: "token-a", user });
    expect(authService.login).toHaveBeenCalledTimes(1);
  });

  it("shows the message sent by the server when login fails", async () => {
    vi.mocked(authService.login).mockRejectedValue({ message: "Email atau password salah", status: 401 });

    await submitLogin();

    expect(await screen.findByText("Email atau password salah")).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBeNull();
  });

  it("treats a response without a token as a failed login", async () => {
    vi.mocked(authService.login).mockResolvedValue({ data: {} } as never);

    await submitLogin();

    expect(await screen.findByText(/token/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "Login" })).toBeEnabled());
    expect(screen.queryByText("Login success")).not.toBeInTheDocument();
  });
});
