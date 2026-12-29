import { QueryClientProvider } from "@tanstack/react-query";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";

import { Toaster, toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
import { startMockApi } from "@/mocks";
import { MOCK_ACCOUNTS } from "@/mocks/accounts";
import { postsMock } from "@/mocks/posts";
import { postsRoutes } from "@/routes/private/posts.routes";
import { postService } from "@/services/post.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders, waitForRouter } from "@/test/test-utils";

// Dimuat di awal, supaya waktu unduh modulnya tidak dihitung ke batas waktu tes.
import "@/pages/cms/Posts/Create";
import "@/pages/cms/Posts/Detail";
import "@/pages/cms/Posts/List";
import "@/pages/cms/Posts/Update";

// Halaman, hook, service, dan interceptor yang asli; hanya servernya yang tiruan.

const open = async (path: string) => {
  const router = createMemoryRouter([{ path: "/", children: [postsRoutes] }], { initialEntries: [path] });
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
const getNames = () => postsMock.getItems().map((post) => post.name);

beforeAll(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined); // queryClient mencatat error API
  startMockApi();
});

beforeEach(() => {
  postsMock.reset();
  queryClient.clear();
  toaster.remove();
  useAuthStore.getState().setAuth("mock-token-superadmin", MOCK_ACCOUNTS[0]!);
});

it("lists and searches posts", async () => {
  await open("/posts/list");
  await findRow("Post 1");

  await userEvent.type(screen.getByPlaceholderText(/^Search/), "Post 24");

  expect(await findRow("Post 24")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("link", { name: "Post 1" })).not.toBeInTheDocument());
});

it("creates a post and returns to the list", async () => {
  const router = await open("/posts/create");

  await userEvent.type(screen.getByLabelText("Name*"), "New post");
  await userEvent.click(screen.getByRole("button", { name: "Create post" }));

  expect(await screen.findByText("Post created")).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/posts/list");
  expect(await findRow("New post")).toBeInTheDocument();
});

it("explains what is missing before sending anything", async () => {
  const create = vi.spyOn(postService, "create");
  await open("/posts/create");

  await userEvent.click(screen.getByRole("button", { name: "Create post" }));

  expect(await screen.findByText("Name is required")).toBeInTheDocument();
  expect(create).not.toHaveBeenCalled();
  create.mockRestore();
});

it("shows a server validation message on its field", async () => {
  await open("/posts/update/2");
  const field = await screen.findByLabelText("Name*");

  await userEvent.clear(field);
  await userEvent.type(field, "Post 1");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(field).toHaveAttribute("aria-invalid", "true"));
  expect(within(field.closest<HTMLElement>("[role=group]")!).getByText(/already been taken/)).toBeInTheDocument();
});

it("fills in the current data and keeps what was not changed", async () => {
  const before = postsMock.getItems().find(({ id }) => id === 2)!;
  const router = await open("/posts/update/2");
  const field = await screen.findByLabelText("Name*");
  expect(field).toHaveValue("Post 2");

  await userEvent.type(field, " edited");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/posts/list"));
  expect(postsMock.getItems().find(({ id }) => id === 2)).toEqual({ ...before, name: "Post 2 edited" });
});

it("asks first before deleting, and keeps the post when cancelled", async () => {
  await open("/posts/list");

  await userEvent.click(within(await findRow("Post 1")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" }));
  expect(getNames()).toContain("Post 1");

  await userEvent.click(within(await findRow("Post 1")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("Post deleted")).toBeInTheDocument();
  expect(getNames()).not.toContain("Post 1");
});

it("deletes several posts at once", async () => {
  await open("/posts/list");
  await userEvent.click(within(await findRow("Post 1")).getByRole("checkbox"));
  await userEvent.click(within(await findRow("Post 2")).getByRole("checkbox"));
  await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]!);

  const dialog = within(await screen.findByRole("dialog", { name: "Delete 2 posts?" }));
  await userEvent.click(dialog.getByRole("button", { name: "Delete" }));

  expect(await screen.findByText("2 posts deleted")).toBeInTheDocument();
  expect(getNames()).toHaveLength(22);
});

it("shows the detail, and returns to the list after deleting it", async () => {
  const router = await open("/posts/detail/3");
  expect(await screen.findByRole("heading", { name: "Post 3" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/posts/list"));
  expect(getNames()).not.toContain("Post 3");
});

it("only shows the buttons the user may use", async () => {
  useAuthStore.getState().setUser({ ...MOCK_ACCOUNTS[0]!, role: "viewer", permissions: ["posts.view"] });
  await open("/posts/list");

  await findRow("Post 1");
  expect(screen.queryByRole("button", { name: "Add post" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
});

it("says so when the post does not exist", async () => {
  await open("/posts/detail/9999");

  expect(await screen.findByText("Post not found")).toBeInTheDocument();
});
