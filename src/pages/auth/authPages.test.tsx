import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Toaster, toaster } from "@/components/ui/toaster";
import GuestRoute from "@/routes/guards/GuestRoute";
import { authRoutes } from "@/routes/public/auth.routes";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders, waitForRouter } from "@/test/test-utils";

// Dimuat di awal, supaya waktu unduh modulnya tidak dihitung ke batas waktu tes.
import "@/pages/auth/ForgotPassword";
import "@/pages/auth/Login";
import "@/pages/auth/LoginSplitCarousel";
import "@/pages/auth/LoginSplitGradient";
import "@/pages/auth/LoginSplitImage";
import "@/pages/auth/LoginSplitMockup";
import "@/pages/auth/Register";

vi.mock("@/services/auth.service", () => ({
  authService: { login: vi.fn(), register: vi.fn(), forgotPassword: vi.fn() },
}));

const user = { id: 1, name: "Admin", email: "admin@example.com", role: "admin" as const };

const renderAt = async (path: string) => {
  const router = createMemoryRouter(
    [
      { element: <GuestRoute />, children: [authRoutes] },
      { path: "/", element: <p>Beranda</p> },
    ],
    { initialEntries: [`/auth/${path}`] }
  );
  await waitForRouter(router);
  renderWithProviders(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );
  return router;
};

const type = (label: RegExp, value: string) => userEvent.type(screen.getByLabelText(label, { selector: "input" }), value);
const click = (name: string) => userEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  vi.mocked(authService.login).mockReset();
  vi.mocked(authService.register).mockReset();
  vi.mocked(authService.forgotPassword).mockReset();
  toaster.remove();
  useAuthStore.getState().logout();
});

describe("split login pages", () => {
  it.each(["carousel", "image", "gradient", "mockup"])("signs in from the %s variant", async (variant) => {
    vi.mocked(authService.login).mockResolvedValue({ success: true, message: "", data: { token: "token-a", user } });
    await renderAt(`login-split-${variant}`);

    await type(/^Email/, "admin@example.com");
    await type(/^Password/, "rahasia");
    await click("Masuk");

    expect(await screen.findByText("Beranda")).toBeInTheDocument();
    expect(useAuthStore.getState()).toMatchObject({ token: "token-a", user });
  });

  it("validates before calling the server, then shows its message", async () => {
    vi.mocked(authService.login).mockRejectedValue({ message: "Email atau password salah", status: 401 });
    await renderAt("login-split-image");

    await click("Masuk");
    expect(await screen.findByText("Email wajib diisi")).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();

    await type(/^Email/, "admin@example.com");
    await type(/^Password/, "salah");
    await click("Masuk");
    expect(await screen.findByText("Email atau password salah")).toBeInTheDocument();
  });
});

describe("ForgotPassword", () => {
  it("is reachable from login and confirms without revealing whether the account exists", async () => {
    vi.mocked(authService.forgotPassword).mockResolvedValue({ success: true, message: "", data: null });
    const router = await renderAt("login-split-image");

    await userEvent.click(screen.getByRole("link", { name: "Lupa password?" }));
    expect(await screen.findByRole("heading", { name: "Lupa password" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/auth/forgot-password");

    await type(/^Email/, "siapa@example.com");
    await click("Kirim link");
    expect(await screen.findByRole("status")).toHaveTextContent("Jika siapa@example.com terdaftar");

    await click("Pakai email lain");
    expect(screen.getByRole("button", { name: "Kirim link" })).toBeInTheDocument();
  });
});

describe("Register", () => {
  const fill = async (confirmation: string) => {
    await type(/^Nama/, "Budi Santoso");
    await type(/^Email/, "budi@example.com");
    await type(/^Password/, "Rahasia1!");
    await type(/^Ulangi password/, confirmation);
    await click("Daftar");
  };

  it("rejects a different password confirmation", async () => {
    await renderAt("register");
    await fill("Rahasia2!");
    expect(await screen.findByText("Password tidak sama")).toBeInTheDocument();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it("shows server validation next to its field", async () => {
    vi.mocked(authService.register).mockRejectedValue({ status: 422, message: "Gagal", errors: { email: ["Email sudah dipakai"] } });
    await renderAt("register");
    await fill("Rahasia1!");
    expect(await screen.findByText("Email sudah dipakai")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email/)).toHaveFocus();
  });

  it("goes to login after the account is created", async () => {
    vi.mocked(authService.register).mockResolvedValue({ success: true, message: "", data: null });
    const router = await renderAt("register");
    await fill("Rahasia1!");
    expect(await screen.findByText("Akun berhasil dibuat. Silakan masuk.")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Login" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/auth/login");
  });
});
