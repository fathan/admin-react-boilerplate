import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ModalProvider } from "@/providers/modal.providers";
import { useAppStore } from "@/stores/appStore";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders } from "@/test/test-utils";
import CmsLayout from "./CmsLayout";
import ErrorPage from "./ErrorPage";

const Broken = (): never => {
  throw new Error("Data rusak");
};

const open = (path: string) => {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <CmsLayout />,
        children: [
          {
            errorElement: <ErrorPage />,
            children: [
              { path: "dashboard", element: <p>Isi dashboard</p> },
              { path: "categories", element: <p>Isi kategori</p> },
              { path: "rusak", element: <Broken /> },
            ],
          },
        ],
      },
    ],
    { initialEntries: [path] }
  );
  renderWithProviders(
    <ModalProvider>
      <RouterProvider router={router} />
    </ModalProvider>
  );
  return router;
};

beforeEach(() => {
  useAppStore.setState({ isMobileMenuOpen: false });
  useAuthStore.getState().setAuth("token", { id: 1, name: "User", email: "user@example.com", role: "superadmin" });
});

describe("mobile menu", () => {
  it("opens from the header and closes after choosing a page", async () => {
    const router = open("/dashboard");

    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const menu = await screen.findByRole("dialog", { name: "Menu" });
    await userEvent.click(within(menu).getByRole("link", { name: "Categories" }));

    expect(router.state.location.pathname).toBe("/categories");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("closes when the chosen page is already open", async () => {
    open("/categories");

    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("link", { name: "Categories" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("closes with its close button and the Escape key", async () => {
    open("/dashboard");

    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});

describe("page errors", () => {
  it("keeps the menu usable when a page crashes", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const router = open("/rusak");

    expect(screen.getByRole("heading", { name: "Terjadi kesalahan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Muat ulang" })).toBeInTheDocument();

    const sidebar = document.getElementById("cms-sidebar")!;
    await userEvent.click(within(sidebar).getByText("Categories"));

    expect(router.state.location.pathname).toBe("/categories");
    expect(await screen.findByText("Isi kategori")).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
