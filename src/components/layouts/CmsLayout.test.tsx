import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import "@/i18n/config";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ModalProvider } from "@/providers/modal.providers";
import { useAppStore } from "@/stores/appStore";
import { useAuthStore } from "@/stores/authStore";
import { useTourStore } from "@/stores/tourStore";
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
              { path: "roles", element: <p>Isi role</p> },
              { path: "posts/create", element: <p>Isi buat post</p> },
              { path: "users/list", element: <p>Isi user</p> },
              { path: "documentations/table/datatable/filter", element: <p>Isi filter</p> },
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
  useAppStore.setState({ isMobileMenuOpen: false, isAppearanceOpen: false });
  useTourStore.setState({ isOpen: false, seenBy: [1, 2, 3] });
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

describe("sidebar", () => {
  const getSidebar = () => within(document.getElementById("cms-sidebar")!);

  it("marks exactly one menu as the current page", () => {
    open("/posts/create");

    const current = getSidebar()
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "page");

    expect(current.map((link) => link.textContent)).toEqual(["Posts"]);
  });

  it("opens a group when one of its pages is reached from elsewhere", async () => {
    const router = open("/dashboard");
    expect(getSidebar().getByRole("button", { name: "Users" })).toHaveAttribute("aria-expanded", "false");

    await act(() => router.navigate("/users/list"));

    expect(getSidebar().getByRole("button", { name: "Users" })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("top bar", () => {
  const getTopbar = () => within(document.getElementById("cms-topbar")!);

  beforeEach(() => useAppStore.getState().setAppearance({ menuLayout: "topbar" }));
  afterEach(() => act(() => useAppStore.getState().resetAppearance()));

  it("replaces the sidebar and its toggle", () => {
    open("/dashboard");

    expect(document.getElementById("cms-sidebar")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Toggle sidebar" })).not.toBeInTheDocument();
    expect(getTopbar().getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");
  });

  it("holds the appearance button and the account menu", async () => {
    open("/dashboard");

    await userEvent.click(getTopbar().getByRole("button", { name: "Account menu for User" }));
    expect(await screen.findByText("user@example.com")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");

    await userEvent.click(getTopbar().getByRole("button", { name: "Appearance settings" }));
    expect(await screen.findAllByRole("dialog", { name: "Customize" })).toHaveLength(1);
  });

  it("lists the same menus as the sidebar, without groups", () => {
    open("/dashboard");

    for (const name of ["Posts", "Pages", "Categories", "Tags", "Comments", "Media", "Menu", "Log Activity"]) {
      expect(getTopbar().getByRole("link", { name })).toBeInTheDocument();
    }
    for (const name of ["Point of Sale", "Users", "Documentations"]) {
      expect(getTopbar().getByRole("button", { name })).toBeInTheDocument();
    }
    expect(getTopbar().queryByText("Posts & Pages")).not.toBeInTheDocument();
  });

  it("opens a page from a dropdown, then closes it", async () => {
    const router = open("/dashboard");

    await userEvent.click(getTopbar().getByRole("button", { name: "Users" }));
    const panel = await screen.findByRole("dialog", { name: "Users" });
    await userEvent.click(within(panel).getByRole("link", { name: "Roles & Permissions" }));

    expect(router.state.location.pathname).toBe("/roles");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("shows the current page inside nested menus", async () => {
    open("/documentations/table/datatable/filter");

    await userEvent.click(getTopbar().getByRole("button", { name: "Documentations" }));

    const panel = within(await screen.findByRole("dialog", { name: "Documentations" }));
    expect(panel.getByRole("link", { name: "Filter" })).toHaveAttribute("aria-current", "page");
  });
});

describe("nested documentation menu", () => {
  const getSidebar = () => within(document.getElementById("cms-sidebar")!);

  it("opens every level down to the current page", () => {
    open("/documentations/table/datatable/filter");

    for (const name of ["Documentations", "Tables", "Datatable"]) {
      expect(getSidebar().getByRole("button", { name })).toHaveAttribute("aria-expanded", "true");
    }
    expect(getSidebar().getByRole("button", { name: "Misc" })).toHaveAttribute("aria-expanded", "false");
    expect(getSidebar().getByRole("link", { name: "Filter" })).toHaveAttribute("aria-current", "page");
  });

  it("reaches a nested page by opening its parents", async () => {
    const router = open("/dashboard");

    for (const name of ["Documentations", "Tables", "Datatable"]) {
      await userEvent.click(getSidebar().getByRole("button", { name }));
    }
    await userEvent.click(getSidebar().getByRole("link", { name: "Filter" }));

    expect(router.state.location.pathname).toBe("/documentations/table/datatable/filter");
  });
});

describe("header", () => {
  it("jumps to a page from the menu search with the keyboard", async () => {
    const router = open("/dashboard");

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    await userEvent.type(await screen.findByRole("combobox"), "categories{Enter}");

    expect(router.state.location.pathname).toBe("/categories");
  });

  it("only offers pages the role may open", async () => {
    useAuthStore.getState().setAuth("token", { id: 2, name: "Tamu", email: "tamu@example.com", role: "viewer" });
    open("/dashboard");

    await userEvent.click(screen.getByRole("button", { name: "Search menu" }));

    // Mencari teks di daftar jauh lebih cepat daripada menghitung nama semua `option`.
    const results = within(await screen.findByRole("listbox"));
    expect(results.getByText("Comments")).toBeInTheDocument();
    expect(results.queryByText("Posts")).not.toBeInTheDocument();
  });

  it("shows who is signed in", async () => {
    useAuthStore.getState().setAuth("token", { id: 3, name: "Budi", email: "budi@example.com", role: "editor" });
    open("/dashboard");

    await userEvent.click(screen.getByRole("button", { name: "Account menu for Budi" }));

    expect(await screen.findByText("budi@example.com")).toBeInTheDocument();
  });
});

describe("commands", () => {
  const run = async (query: string) => {
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    await userEvent.type(await screen.findByRole("combobox"), `${query}{Enter}`);
  };

  it("opens the appearance settings", async () => {
    open("/dashboard");

    await run("appearance settings");

    expect(await screen.findByRole("dialog", { name: "Customize" })).toBeInTheDocument();
  });

  it("applies a theme preset", async () => {
    open("/dashboard");

    await run("forest");

    expect(useAppStore.getState()).toMatchObject({ themeColor: "green", sidebarStyle: "brand" });
    act(() => useAppStore.getState().resetAppearance());
  });

  it("asks before logging out", async () => {
    open("/dashboard");

    await run("logout");

    expect(await screen.findByText("Are you sure you want to logout?")).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBe("token");
  });

  it("only offers what the role may create", async () => {
    useAuthStore.getState().setAuth("token", { id: 2, name: "Tamu", email: "tamu@example.com", role: "viewer" });
    open("/dashboard");

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });

    const results = within(await screen.findByRole("listbox"));
    expect(results.queryByText("Create a new post")).not.toBeInTheDocument();
    expect(results.getByText("Take a tour")).toBeInTheDocument();
  });
});

describe("welcome tour", () => {
  it("starts by itself once for each user", async () => {
    useTourStore.setState({ seenBy: [] });
    open("/dashboard");

    expect(await screen.findByText("Welcome!")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Close tour" }));

    await waitFor(() => expect(screen.queryByText("Welcome!")).not.toBeInTheDocument());
    expect(useTourStore.getState().seenBy).toEqual([1]);
  });

  it("stays closed for a user who has seen it, and can be started again", async () => {
    open("/dashboard");
    expect(screen.queryByText("Welcome!")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Account menu for User" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Take a tour" }));

    expect(await screen.findByText("Welcome!")).toBeInTheDocument();
  });
});

describe("skip link", () => {
  it("moves the focus past the menu to the content", async () => {
    open("/dashboard");

    await userEvent.click(screen.getByRole("link", { name: "Skip to content" }));

    expect(screen.getByRole("main")).toHaveFocus();
  });
});

describe("content width", () => {
  it("is limited only when boxed", () => {
    open("/dashboard");
    expect(screen.getByRole("main")).not.toHaveClass("max-w-5xl");

    act(() => useAppStore.getState().setAppearance({ contentWidth: "boxed" }));
    expect(screen.getByRole("main")).toHaveClass("max-w-5xl");

    act(() => useAppStore.getState().resetAppearance());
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

describe("idle timeout", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("warns after 14 minutes without activity", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"], shouldAdvanceTime: true });
    open("/dashboard");
    expect(screen.queryByText("Sesi akan berakhir")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(14 * 60 * 1000);
    });

    expect(await screen.findByText("Sesi akan berakhir")).toBeInTheDocument();
  });
});
