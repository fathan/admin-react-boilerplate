import { QueryClientProvider } from "@tanstack/react-query";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";

import { Toaster, toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
import { startMockApi } from "@/mocks";
import { MOCK_ACCOUNTS } from "@/mocks/accounts";
import { mockRoles, resetMockRoles } from "@/mocks/roleStore";
import { mockUsers, resetMockUsers, setMockUsers } from "@/mocks/users";
import RoleRoute from "@/routes/guards/RoleRoute";
import { rolesRoutes } from "@/routes/private/roles.routes";
import { profileService } from "@/services/profile.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders, waitForRouter } from "@/test/test-utils";

// Dimuat di awal, supaya waktu unduh modulnya tidak dihitung ke batas waktu tes.
import "@/pages/cms/Roles/Create";
import "@/pages/cms/Roles/List";
import "@/pages/cms/Roles/Update";

const open = async (path: string) => {
  const router = createMemoryRouter([{ path: "/", element: <RoleRoute />, children: [rolesRoutes] }], { initialEntries: [path] });
  await waitForRouter(router);
  renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );
  return router;
};

const card = async (name: string) => within((await screen.findByRole("heading", { name })).closest("article")!);
const box = (name: string) => screen.getByRole("checkbox", { name });
const getRole = (name: string) => mockRoles.find((role) => role.name === name);

beforeAll(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  startMockApi();
});

beforeEach(() => {
  resetMockRoles();
  resetMockUsers();
  queryClient.clear();
  toaster.remove();
  useAuthStore.getState().setAuth("mock-token-superadmin", MOCK_ACCOUNTS[0]!);
});

it("lists roles, and protects the system ones", async () => {
  await open("/roles/list");

  const superadmin = await card("Superadmin");
  expect(superadmin.getByText("Everything, always")).toBeInTheDocument();
  expect(superadmin.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  expect((await card("Admin")).queryByRole("button", { name: "Delete Admin" })).not.toBeInTheDocument();
  expect((await card("Content Writer")).getByText("Posts, Tags, Media")).toBeInTheDocument();
});

it("creates a role", async () => {
  const router = await open("/roles/create");
  await userEvent.click(await screen.findByRole("button", { name: "Create role" }));
  expect(await screen.findByText("Name is required")).toBeInTheDocument();
  expect(screen.getByText("Choose at least one permission")).toBeInTheDocument();

  await userEvent.type(screen.getByLabelText("Name*"), "Kasir Toko");
  await userEvent.click(box("Tags: Create"));
  expect(screen.getByText("2 selected")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Create role" }));

  expect(await screen.findByText("Role created")).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/roles/list");
  expect(getRole("kasir-toko")).toMatchObject({ label: "Kasir Toko", permissions: ["tags.view", "tags.create"] });
});

it("starts from a copy", async () => {
  await open("/roles/create?from=5");
  expect(await screen.findByLabelText("Name*")).toHaveValue("Content Writer copy");
  expect(box("Posts: Create")).toBeChecked();
  expect(box("Posts: Delete")).not.toBeChecked();
});

it("changes the permissions of a role", async () => {
  const router = await open("/roles/update/4");
  await screen.findByLabelText("Name*");
  await userEvent.click(box("Comments: View"));
  await userEvent.click(box("Tags: Delete"));
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/roles/list"));
  expect(getRole("viewer")!.permissions).toEqual(["tags.view", "tags.delete", "media.view"]);

  // Berlaku untuk sesi yang sedang berjalan setelah profilnya diambil ulang
  useAuthStore.getState().setAuth("mock-token-viewer", MOCK_ACCOUNTS[3]!);
  expect((await profileService.get()).data.permissions).toContain("tags.delete");
});

it("deletes a role only when nobody uses it", async () => {
  setMockUsers(mockUsers.map((user) => (user.id === 9 ? { ...user, role: "content-writer" } : user)));
  await open("/roles/list");
  const used = await card("Content Writer");
  expect(used.getByText("1 user")).toBeInTheDocument();
  expect(used.getByRole("button", { name: "Delete Content Writer" })).toBeDisabled();

  resetMockUsers();
  await queryClient.invalidateQueries();
  await waitFor(() => expect(screen.getByRole("button", { name: "Delete Content Writer" })).toBeEnabled());
  await userEvent.click(screen.getByRole("button", { name: "Delete Content Writer" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("Role deleted")).toBeInTheDocument();
  expect(getRole("content-writer")).toBeUndefined();
});

it("does not let anyone grant what they lack themselves", async () => {
  useAuthStore.getState().setUser({ ...MOCK_ACCOUNTS[0]!, role: "admin", permissions: ["roles.view", "roles.update", "tags.view"] });
  await open("/roles/update/4");
  await screen.findByLabelText("Name*");
  expect(box("Tags: View")).toBeEnabled();
  expect(box("Tags: Delete")).toBeDisabled();
  expect(box("Users: Create")).toBeDisabled();
});

it("closes pages without the right permission", async () => {
  useAuthStore.getState().setUser({ ...MOCK_ACCOUNTS[0]!, role: "admin", permissions: ["roles.view"] });
  const router = await open("/roles/list");
  await card("Viewer");
  expect(screen.queryByRole("button", { name: "Add role" })).not.toBeInTheDocument();

  await router.navigate("/roles/create");
  expect(await screen.findByRole("heading", { name: "Akses ditolak" })).toBeInTheDocument();
});
