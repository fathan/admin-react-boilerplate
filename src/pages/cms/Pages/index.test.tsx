import { QueryClientProvider } from "@tanstack/react-query";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";

import { Toaster, toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
import { startMockApi } from "@/mocks";
import { MOCK_ACCOUNTS } from "@/mocks/accounts";
import { pagesMock } from "@/mocks/pages";
import { pagesRoutes } from "@/routes/private/pages.routes";
import { pageService } from "@/services/page.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders, waitForRouter } from "@/test/test-utils";

// Dimuat di awal, supaya waktu unduh modulnya tidak dihitung ke batas waktu tes.
import "@/pages/cms/Pages/Create";
import "@/pages/cms/Pages/Detail";
import "@/pages/cms/Pages/List";
import "@/pages/cms/Pages/Update";

// Halaman, hook, service, dan interceptor yang asli; hanya servernya yang tiruan.

const open = async (path: string) => {
  const router = createMemoryRouter([{ path: "/", children: [pagesRoutes] }], { initialEntries: [path] });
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
const getNames = () => pagesMock.getItems().map((page) => page.name);

beforeAll(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined); // queryClient mencatat error API
  startMockApi();
});

beforeEach(() => {
  pagesMock.reset();
  queryClient.clear();
  toaster.remove();
  useAuthStore.getState().setAuth("mock-token-superadmin", MOCK_ACCOUNTS[0]!);
});

it("lists and searches pages", async () => {
  await open("/pages/list");
  await findRow("Page 1");

  await userEvent.type(screen.getByPlaceholderText(/^Search/), "Page 24");

  expect(await findRow("Page 24")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("link", { name: "Page 1" })).not.toBeInTheDocument());
});

it("creates a page and returns to the list", async () => {
  const router = await open("/pages/create");

  await userEvent.type(screen.getByLabelText("Name*"), "New page");
  await userEvent.click(screen.getByRole("button", { name: "Create page" }));

  expect(await screen.findByText("Page created")).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/pages/list");
  expect(await findRow("New page")).toBeInTheDocument();
});

it("explains what is missing before sending anything", async () => {
  const create = vi.spyOn(pageService, "create");
  await open("/pages/create");

  await userEvent.click(screen.getByRole("button", { name: "Create page" }));

  expect(await screen.findByText("Name is required")).toBeInTheDocument();
  expect(create).not.toHaveBeenCalled();
  create.mockRestore();
});

it("shows a server validation message on its field", async () => {
  await open("/pages/update/2");
  const field = await screen.findByLabelText("Name*");

  await userEvent.clear(field);
  await userEvent.type(field, "Page 1");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(field).toHaveAttribute("aria-invalid", "true"));
  expect(within(field.closest<HTMLElement>("[role=group]")!).getByText(/already been taken/)).toBeInTheDocument();
});

it("fills in the current data and keeps what was not changed", async () => {
  const before = pagesMock.getItems().find(({ id }) => id === 2)!;
  const router = await open("/pages/update/2");
  const field = await screen.findByLabelText("Name*");
  expect(field).toHaveValue("Page 2");

  await userEvent.type(field, " edited");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/pages/list"));
  expect(pagesMock.getItems().find(({ id }) => id === 2)).toEqual({ ...before, name: "Page 2 edited" });
});

it("asks first before deleting, and keeps the page when cancelled", async () => {
  await open("/pages/list");

  await userEvent.click(within(await findRow("Page 1")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" }));
  expect(getNames()).toContain("Page 1");

  await userEvent.click(within(await findRow("Page 1")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("Page deleted")).toBeInTheDocument();
  expect(getNames()).not.toContain("Page 1");
});

it("deletes several pages at once", async () => {
  await open("/pages/list");
  await userEvent.click(within(await findRow("Page 1")).getByRole("checkbox"));
  await userEvent.click(within(await findRow("Page 2")).getByRole("checkbox"));
  await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]!);

  const dialog = within(await screen.findByRole("dialog", { name: "Delete 2 pages?" }));
  await userEvent.click(dialog.getByRole("button", { name: "Delete" }));

  expect(await screen.findByText("2 pages deleted")).toBeInTheDocument();
  expect(getNames()).toHaveLength(22);
});

it("shows the detail, and returns to the list after deleting it", async () => {
  const router = await open("/pages/detail/3");
  expect(await screen.findByRole("heading", { name: "Page 3" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/pages/list"));
  expect(getNames()).not.toContain("Page 3");
});

it("only shows the buttons the user may use", async () => {
  useAuthStore.getState().setUser({ ...MOCK_ACCOUNTS[0]!, role: "viewer", permissions: ["pages.view"] });
  await open("/pages/list");

  await findRow("Page 1");
  expect(screen.queryByRole("button", { name: "Add page" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
});

it("says so when the page does not exist", async () => {
  await open("/pages/detail/9999");

  expect(await screen.findByText("Page not found")).toBeInTheDocument();
});
