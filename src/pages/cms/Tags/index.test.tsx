import { QueryClientProvider } from "@tanstack/react-query";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";

import { Toaster, toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
import { startMockApi } from "@/mocks";
import { MOCK_ACCOUNTS } from "@/mocks/accounts";
import { tagsMock } from "@/mocks/tags";
import { tagsRoutes } from "@/routes/private/tags.routes";
import { tagService } from "@/services/tag.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders, waitForRouter } from "@/test/test-utils";

// Dimuat di awal, supaya waktu unduh modulnya tidak dihitung ke batas waktu tes.
import "@/pages/cms/Tags/Create";
import "@/pages/cms/Tags/Detail";
import "@/pages/cms/Tags/List";
import "@/pages/cms/Tags/Update";

// Halaman, hook, service, dan interceptor yang asli; hanya servernya yang tiruan.

const open = async (path: string) => {
  const router = createMemoryRouter([{ path: "/", children: [tagsRoutes] }], { initialEntries: [path] });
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
const getNames = () => tagsMock.getItems().map((tag) => tag.name);

beforeAll(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined); // queryClient mencatat error API
  startMockApi();
});

beforeEach(() => {
  tagsMock.reset();
  queryClient.clear();
  toaster.remove();
  useAuthStore.getState().setAuth("mock-token-superadmin", MOCK_ACCOUNTS[0]!);
});

it("lists and searches tags", async () => {
  await open("/tags/list");
  await findRow("Tag 1");

  await userEvent.type(screen.getByPlaceholderText(/^Search/), "Tag 24");

  expect(await findRow("Tag 24")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("link", { name: "Tag 1" })).not.toBeInTheDocument());
});

it("creates a tag and returns to the list", async () => {
  const router = await open("/tags/create");

  await userEvent.type(screen.getByLabelText("Name*"), "New tag");
  await userEvent.click(screen.getByRole("button", { name: "Create tag" }));

  expect(await screen.findByText("Tag created")).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/tags/list");
  expect(await findRow("New tag")).toBeInTheDocument();
});

it("explains what is missing before sending anything", async () => {
  const create = vi.spyOn(tagService, "create");
  await open("/tags/create");

  await userEvent.click(screen.getByRole("button", { name: "Create tag" }));

  expect(await screen.findByText("Name is required")).toBeInTheDocument();
  expect(create).not.toHaveBeenCalled();
  create.mockRestore();
});

it("shows a server validation message on its field", async () => {
  await open("/tags/update/2");
  const field = await screen.findByLabelText("Name*");

  await userEvent.clear(field);
  await userEvent.type(field, "Tag 1");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(field).toHaveAttribute("aria-invalid", "true"));
  expect(within(field.closest<HTMLElement>("[role=group]")!).getByText(/already been taken/)).toBeInTheDocument();
});

it("fills in the current data and keeps what was not changed", async () => {
  const before = tagsMock.getItems().find(({ id }) => id === 2)!;
  const router = await open("/tags/update/2");
  const field = await screen.findByLabelText("Name*");
  expect(field).toHaveValue("Tag 2");

  await userEvent.type(field, " edited");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/tags/list"));
  expect(tagsMock.getItems().find(({ id }) => id === 2)).toEqual({ ...before, name: "Tag 2 edited" });
});

it("asks first before deleting, and keeps the tag when cancelled", async () => {
  await open("/tags/list");

  await userEvent.click(within(await findRow("Tag 1")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" }));
  expect(getNames()).toContain("Tag 1");

  await userEvent.click(within(await findRow("Tag 1")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("Tag deleted")).toBeInTheDocument();
  expect(getNames()).not.toContain("Tag 1");
});

it("deletes several tags at once", async () => {
  await open("/tags/list");
  await userEvent.click(within(await findRow("Tag 1")).getByRole("checkbox"));
  await userEvent.click(within(await findRow("Tag 2")).getByRole("checkbox"));
  await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]!);

  const dialog = within(await screen.findByRole("dialog", { name: "Delete 2 tags?" }));
  await userEvent.click(dialog.getByRole("button", { name: "Delete" }));

  expect(await screen.findByText("2 tags deleted")).toBeInTheDocument();
  expect(getNames()).toHaveLength(22);
});

it("shows the detail, and returns to the list after deleting it", async () => {
  const router = await open("/tags/detail/3");
  expect(await screen.findByRole("heading", { name: "Tag 3" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/tags/list"));
  expect(getNames()).not.toContain("Tag 3");
});

it("only shows the buttons the user may use", async () => {
  useAuthStore.getState().setUser({ ...MOCK_ACCOUNTS[0]!, role: "viewer", permissions: ["tags.view"] });
  await open("/tags/list");

  await findRow("Tag 1");
  expect(screen.queryByRole("button", { name: "Add tag" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
});

it("says so when the tag does not exist", async () => {
  await open("/tags/detail/9999");

  expect(await screen.findByText("Tag not found")).toBeInTheDocument();
});
