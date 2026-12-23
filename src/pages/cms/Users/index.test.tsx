import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { Toaster, toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
import { startMockApi } from "@/mocks";
import { MOCK_ACCOUNTS } from "@/mocks/accounts";
import { mockUsers, resetMockUsers, setMockUsers } from "@/mocks/users";
import { usersRoutes } from "@/routes/private/users.routes";
import { userService } from "@/services/user.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders, waitForRouter } from "@/test/test-utils";

// Dimuat di awal, supaya waktu unduh modulnya tidak dihitung ke batas waktu tes.
import "@/pages/cms/Users/Create";
import "@/pages/cms/Users/Detail";
import "@/pages/cms/Users/List";
import "@/pages/cms/Users/Update";
import type { Role } from "@/types/auth.types";

// Halaman, hook, service, dan interceptor yang asli; hanya servernya yang tiruan.

const signInAs = (role: Role) =>
  useAuthStore.getState().setAuth(`mock-token-${role}`, MOCK_ACCOUNTS.find((user) => user.role === role)!);

const open = async (path: string) => {
  const router = createMemoryRouter([{ path: "/", children: [usersRoutes] }], { initialEntries: [path] });
  await waitForRouter(router);

  renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );
  return router;
};

const findRow = async (name: string) => (await screen.findByRole("link", { name })).closest("tr")!;

const chooseRole = async (role: string) => {
  await userEvent.click(screen.getByRole("combobox", { name: /role/i }));
  await userEvent.click(await screen.findByRole("option", { name: role }));
};

beforeAll(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined); // queryClient mencatat error API
  startMockApi();
});

beforeEach(() => {
  resetMockUsers();
  queryClient.clear();
  toaster.remove();
  signInAs("superadmin");
});

describe("users list", () => {
  it("shows users with their role and status", async () => {
    await open("/users/list");

    const row = await findRow("Andi Pratama");
    expect(within(row).getByText("Viewer")).toBeInTheDocument();
    expect(within(row).getByText("Inactive")).toBeInTheDocument();
  });

  it("shows why loading failed and can try again", async () => {
    const list = vi.spyOn(userService, "list").mockRejectedValueOnce({ message: "Akses ditutup", status: 403 });
    await open("/users/list");

    expect(await screen.findByText("Akses ditutup")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await findRow("Andi Pratama")).toBeInTheDocument();
    list.mockRestore();
  });

  it("filters by role, status, and join date", async () => {
    await open("/users/list");
    await findRow("Andi Pratama");

    await userEvent.click(screen.getByRole("button", { name: "Filter" }));
    await userEvent.selectOptions(await screen.findByLabelText("Role"), "viewer");
    await userEvent.selectOptions(screen.getByLabelText("Status"), "inactive");
    fireEvent.change(screen.getByLabelText("Joined from"), { target: { value: "2026-05-01" } });
    fireEvent.change(screen.getByLabelText("Joined to"), { target: { value: "2026-05-31" } });

    await waitFor(() => expect(screen.queryByRole("link", { name: "Dev Viewer" })).not.toBeInTheDocument());
    // Baris bisa diganti saat data dimuat ulang, jadi dicari lagi di setiap percobaan
    await waitFor(() => expect(screen.getByRole("link", { name: "Andi Pratama" })).toBeInTheDocument());
  });

  it("protects the signed-in user and higher roles", async () => {
    signInAs("admin");
    await open("/users/list");

    const superadmin = within(await findRow("Dev Superadmin"));
    expect(superadmin.getByRole("button", { name: "Edit" })).toBeDisabled();
    expect(superadmin.getByRole("button", { name: "Delete" })).toBeDisabled();

    const self = within(await findRow("Dev Admin"));
    expect(self.getByRole("button", { name: "Edit" })).toBeEnabled();
    expect(self.getByRole("button", { name: "Delete" })).toBeDisabled();
  });
});

describe("bulk actions", () => {
  const select = async (name: string) => userEvent.click(within(await findRow(name)).getByRole("checkbox"));

  it("deactivates the selected users", async () => {
    await open("/users/list");
    await select("Budi Santoso");
    await select("Citra Lestari");
    await userEvent.click(screen.getByRole("button", { name: "Deactivate" }));

    expect(await screen.findByText("2 users updated")).toBeInTheDocument();
    expect(screen.queryByText("2 selected")).not.toBeInTheDocument();
    expect(within(await findRow("Budi Santoso")).getByText("Inactive")).toBeInTheDocument();
  });

  it("asks once before deleting several users", async () => {
    await open("/users/list");
    await select("Budi Santoso");
    await select("Citra Lestari");
    const toolbarDelete = screen.getAllByRole("button", { name: "Delete" })[0]!;
    await userEvent.click(toolbarDelete);

    const dialog = within(await screen.findByRole("dialog", { name: "Delete 2 users?" }));
    expect(dialog.getByText(/Budi Santoso, Citra Lestari/)).toBeInTheDocument();
    await userEvent.click(dialog.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("2 users deleted")).toBeInTheDocument();
    expect(mockUsers.some((user) => ["Budi Santoso", "Citra Lestari"].includes(user.name))).toBe(false);
  });

  it("reports how many succeeded when some fail", async () => {
    await open("/users/list");
    await select("Budi Santoso");
    await select("Citra Lestari");
    setMockUsers(mockUsers.filter((user) => user.name !== "Citra Lestari")); // sudah dihapus orang lain
    await userEvent.click(screen.getByRole("button", { name: "Deactivate" }));

    expect(await screen.findByText("1 of 2 users updated")).toBeInTheDocument();
    expect(screen.getByText("User not found.")).toBeInTheDocument();
  });

  it("does not let the signed-in user be selected", async () => {
    await open("/users/list");

    expect(within(await findRow("Dev Superadmin")).getByRole("checkbox")).toBeDisabled();
  });
});

describe("import users", () => {
  it("imports the valid rows and explains the rows refused by the server", async () => {
    signInAs("admin");
    await open("/users/list");
    await findRow("Andi Pratama");
    await userEvent.click(screen.getByRole("button", { name: "Import" }));

    const csv = [
      "Name,Email,Password,Role,Status",
      "Rina Baru,rina@example.com,password123,Editor,",
      "Sari Baru,sari@example.com,password123,superadmin,active",
      "Andi Lagi,andi.pratama@example.com,password123,viewer,inactive",
    ].join("\n");
    const dialog = within(await screen.findByRole("dialog"));
    await userEvent.upload(
      document.querySelector<HTMLInputElement>('input[type="file"]')!,
      new File([csv], "users.csv", { type: "text/csv" })
    );

    // Admin tidak boleh membuat superadmin, juga lewat import
    expect(await dialog.findByText("Role must be one of: admin, editor, viewer, content-writer")).toBeInTheDocument();
    expect(dialog.queryByText("password123")).not.toBeInTheDocument();
    await userEvent.click(dialog.getByRole("button", { name: "Import 2 rows" }));

    expect(await dialog.findByText("1 row imported")).toBeInTheDocument();
    expect(dialog.getByText("Row 4: The email has already been taken.")).toBeInTheDocument();
    await userEvent.click(dialog.getByRole("button", { name: "Done" }));

    const row = within(await findRow("Rina Baru"));
    expect(row.getByText("Editor")).toBeInTheDocument();
    expect(row.getByText("Active")).toBeInTheDocument();
  });
});

describe("create user", () => {
  it("creates a user and returns to the list", async () => {
    const router = await open("/users/create");

    await userEvent.type(screen.getByLabelText(/name/i), "Rina Baru");
    await userEvent.type(screen.getByLabelText(/email/i), "rina@example.com");
    await userEvent.type(screen.getByLabelText(/password/i, { selector: "input" }), "password123");
    await chooseRole("Editor");
    await userEvent.click(screen.getByRole("button", { name: "Create user" }));

    expect(await screen.findByText("User created")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/users/list");
    expect(within(await findRow("Rina Baru")).getByText("Editor")).toBeInTheDocument();
  });

  it("creates active users by default, or inactive when switched off", async () => {
    await open("/users/create");

    const status = screen.getByRole("checkbox", { name: "Status" });
    expect(status).toBeChecked();

    await userEvent.type(screen.getByLabelText(/name/i), "Rina Baru");
    await userEvent.type(screen.getByLabelText(/email/i), "rina@example.com");
    await userEvent.type(screen.getByLabelText(/password/i, { selector: "input" }), "password123");
    await chooseRole("Viewer");
    await userEvent.click(status);
    await userEvent.click(screen.getByRole("button", { name: "Create user" }));

    expect(within(await findRow("Rina Baru")).getByText("Inactive")).toBeInTheDocument();
  });

  it("explains what is missing before sending anything", async () => {
    const create = vi.spyOn(userService, "create");
    await open("/users/create");

    await userEvent.click(screen.getByRole("button", { name: "Create user" }));

    expect(await screen.findByText("Name is required")).toBeInTheDocument();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument();
    expect(screen.getByText("Role is required")).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
    create.mockRestore();
  });

  it("shows a server validation message on its field and keeps the input", async () => {
    const router = await open("/users/create");

    await userEvent.type(screen.getByLabelText(/name/i), "Rina Baru");
    await userEvent.type(screen.getByLabelText(/email/i), "andi.pratama@example.com");
    await userEvent.type(screen.getByLabelText(/password/i, { selector: "input" }), "password123");
    await chooseRole("Viewer");
    await userEvent.click(screen.getByRole("button", { name: "Create user" }));

    const field = screen.getByLabelText(/email/i, { selector: "input" });
    await waitFor(() => expect(field).toHaveAttribute("aria-invalid", "true"));
    expect(within(field.closest<HTMLElement>("[role=group]")!).getByText(/already been taken/)).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveValue("Rina Baru");
    expect(router.state.location.pathname).toBe("/users/create");
  });

  it("offers only roles the signed-in user may assign", async () => {
    signInAs("admin");
    await open("/users/create");

    await userEvent.click(screen.getByRole("combobox", { name: /role/i }));

    // Role buatan sendiri baru muncul setelah daftarnya dimuat
    await screen.findByRole("option", { name: "Content Writer" });
    expect((await screen.findAllByRole("option")).map((option) => option.textContent)).toEqual([
      "Admin",
      "Editor",
      "Viewer",
      "Content Writer",
    ]);
  });
});

describe("unsaved changes", () => {
  it("warns before leaving a changed form, but not after saving it", async () => {
    const router = await open("/users/update/5");
    await userEvent.type(await screen.findByLabelText(/name/i), " Baru");

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await userEvent.click(await screen.findByRole("button", { name: "Keep editing" }));
    expect(router.state.location.pathname).toBe("/users/update/5");
    expect(screen.getByLabelText(/name/i)).toHaveValue("Andi Pratama Baru");

    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/users/list"));
    expect(screen.queryByText("Leave without saving?")).not.toBeInTheDocument();
  });
});

describe("update user", () => {
  it("fills in the current data and keeps the password when left blank", async () => {
    const update = vi.spyOn(userService, "update");
    const router = await open("/users/update/5");

    const name = await screen.findByLabelText(/name/i);
    expect(name).toHaveValue("Andi Pratama");
    expect(screen.getByLabelText(/email/i)).toHaveValue("andi.pratama@example.com");

    await userEvent.clear(name);
    await userEvent.type(name, "Andi Baru");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("User updated")).toBeInTheDocument();
    expect(update).toHaveBeenCalledWith("5", {
      name: "Andi Baru",
      email: "andi.pratama@example.com",
      role: "viewer",
      status: "inactive",
    });
    expect(router.state.location.pathname).toBe("/users/list");
    expect(await findRow("Andi Baru")).toBeInTheDocument();
    update.mockRestore();
  });

  it("activates and deactivates a user", async () => {
    await open("/users/update/5");

    const status = await screen.findByRole("checkbox", { name: "Status" });
    expect(status).not.toBeChecked(); // Andi Pratama sedang nonaktif
    await userEvent.click(status);
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(within(await findRow("Andi Pratama")).getByText("Active")).toBeInTheDocument();
  });

  it("does not let users deactivate their own account", async () => {
    await open("/users/update/1");

    expect(await screen.findByRole("checkbox", { name: "Status" })).toBeDisabled();
    expect(screen.getByText("You cannot deactivate your own account")).toBeInTheDocument();
  });

  it("does not open the form for a higher role", async () => {
    signInAs("admin");
    await open("/users/update/1");

    expect(await screen.findByRole("heading", { name: "Akses ditolak" })).toBeInTheDocument();
    expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
  });
});

describe("user detail", () => {
  it("shows the user", async () => {
    await open("/users/detail/5");

    expect(await screen.findByRole("heading", { name: "Andi Pratama" })).toBeInTheDocument();
    expect(screen.getByText("andi.pratama@example.com")).toBeInTheDocument();
    expect(screen.getByText("15 May 2026")).toBeInTheDocument();
  });

  it("says so when the user does not exist", async () => {
    await open("/users/detail/9999");

    expect(await screen.findByText("User not found")).toBeInTheDocument();
  });
});

describe("delete user", () => {
  it("asks first, and keeps the user when cancelled", async () => {
    await open("/users/list");

    await userEvent.click(within(await findRow("Andi Pratama")).getByRole("button", { name: "Delete" }));
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByText(/Andi Pratama/)).toBeInTheDocument();
    await userEvent.click(dialog.getByRole("button", { name: "Cancel" }));

    expect(mockUsers.some((user) => user.name === "Andi Pratama")).toBe(true);
  });

  it("removes the user after confirmation", async () => {
    await open("/users/list");

    await userEvent.click(within(await findRow("Andi Pratama")).getByRole("button", { name: "Delete" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("User deleted")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("link", { name: "Andi Pratama" })).not.toBeInTheDocument());
  });

  it("returns to the list after deleting from the detail page", async () => {
    const router = await open("/users/detail/5");

    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/users/list"));
    expect(mockUsers.some((user) => user.id === 5)).toBe(false);
  });
});
