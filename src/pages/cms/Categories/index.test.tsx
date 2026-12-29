import { QueryClientProvider } from "@tanstack/react-query";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";

import { Toaster, toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
import { startMockApi } from "@/mocks";
import { MOCK_ACCOUNTS } from "@/mocks/accounts";
import { categoriesMock } from "@/mocks/categories";
import { categoriesRoutes } from "@/routes/private/categories.routes";
import { categoryService } from "@/services/category.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders, waitForRouter } from "@/test/test-utils";

// Dimuat di awal, supaya waktu unduh modulnya tidak dihitung ke batas waktu tes.
import "@/pages/cms/Categories/Create";
import "@/pages/cms/Categories/Detail";
import "@/pages/cms/Categories/List";
import "@/pages/cms/Categories/Update";

// Halaman, hook, service, dan interceptor yang asli; hanya servernya yang tiruan.

const open = async (path: string) => {
  const router = createMemoryRouter([{ path: "/", children: [categoriesRoutes] }], { initialEntries: [path] });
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
const getNames = () => categoriesMock.getItems().map((category) => category.name);

beforeAll(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined); // queryClient mencatat error API
  startMockApi();
});

beforeEach(() => {
  categoriesMock.reset();
  queryClient.clear();
  toaster.remove();
  useAuthStore.getState().setAuth("mock-token-superadmin", MOCK_ACCOUNTS[0]!);
});

it("lists and searches categories", async () => {
  await open("/categories/list");
  await findRow("Category 1");

  await userEvent.type(screen.getByPlaceholderText(/^Search/), "Category 24");

  expect(await findRow("Category 24")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("link", { name: "Category 1" })).not.toBeInTheDocument());
});

it("creates a category and returns to the list", async () => {
  const router = await open("/categories/create");

  await userEvent.type(screen.getByLabelText("Name*"), "New category");
  await userEvent.click(screen.getByRole("button", { name: "Create category" }));

  expect(await screen.findByText("Category created")).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/categories/list");
  expect(await findRow("New category")).toBeInTheDocument();
});

it("explains what is missing before sending anything", async () => {
  const create = vi.spyOn(categoryService, "create");
  await open("/categories/create");

  await userEvent.click(screen.getByRole("button", { name: "Create category" }));

  expect(await screen.findByText("Name is required")).toBeInTheDocument();
  expect(create).not.toHaveBeenCalled();
  create.mockRestore();
});

it("shows a server validation message on its field", async () => {
  await open("/categories/update/2");
  const field = await screen.findByLabelText("Name*");

  await userEvent.clear(field);
  await userEvent.type(field, "Category 1");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(field).toHaveAttribute("aria-invalid", "true"));
  expect(within(field.closest<HTMLElement>("[role=group]")!).getByText(/already been taken/)).toBeInTheDocument();
});

it("fills in the current data and keeps what was not changed", async () => {
  const before = categoriesMock.getItems().find(({ id }) => id === 2)!;
  const router = await open("/categories/update/2");
  const field = await screen.findByLabelText("Name*");
  expect(field).toHaveValue("Category 2");

  await userEvent.type(field, " edited");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/categories/list"));
  expect(categoriesMock.getItems().find(({ id }) => id === 2)).toEqual({ ...before, name: "Category 2 edited" });
});

it("asks first before deleting, and keeps the category when cancelled", async () => {
  await open("/categories/list");

  await userEvent.click(within(await findRow("Category 1")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" }));
  expect(getNames()).toContain("Category 1");

  await userEvent.click(within(await findRow("Category 1")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("Category deleted")).toBeInTheDocument();
  expect(getNames()).not.toContain("Category 1");
});

it("deletes several categories at once", async () => {
  await open("/categories/list");
  await userEvent.click(within(await findRow("Category 1")).getByRole("checkbox"));
  await userEvent.click(within(await findRow("Category 2")).getByRole("checkbox"));
  await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]!);

  const dialog = within(await screen.findByRole("dialog", { name: "Delete 2 categories?" }));
  await userEvent.click(dialog.getByRole("button", { name: "Delete" }));

  expect(await screen.findByText("2 categories deleted")).toBeInTheDocument();
  expect(getNames()).toHaveLength(22);
});

it("shows the detail, and returns to the list after deleting it", async () => {
  const router = await open("/categories/detail/3");
  expect(await screen.findByRole("heading", { name: "Category 3" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/categories/list"));
  expect(getNames()).not.toContain("Category 3");
});

it("only shows the buttons the user may use", async () => {
  useAuthStore.getState().setUser({ ...MOCK_ACCOUNTS[0]!, role: "viewer", permissions: ["categories.view"] });
  await open("/categories/list");

  await findRow("Category 1");
  expect(screen.queryByRole("button", { name: "Add category" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
});

it("says so when the category does not exist", async () => {
  await open("/categories/detail/9999");

  expect(await screen.findByText("Category not found")).toBeInTheDocument();
});
