import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { createMemoryRouter, Link, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppUnsavedChangesGuard from ".";

const Form = () => {
  const [isDirty, setIsDirty] = useState(false);
  return (
    <>
      <button onClick={() => setIsDirty(true)}>Ubah</button>
      <Link to="/lain">Pindah</Link>
      <AppUnsavedChangesGuard when={isDirty} />
    </>
  );
};

const open = () => {
  const router = createMemoryRouter(
    [
      { path: "/form", element: <Form /> },
      { path: "/lain", element: <p>Halaman lain</p> },
    ],
    { initialEntries: ["/form"] }
  );
  renderWithProviders(<RouterProvider router={router} />);
  return router;
};

const closeTab = () => fireEvent(window, new Event("beforeunload", { cancelable: true }));

describe("AppUnsavedChangesGuard", () => {
  it("stays out of the way when nothing changed", async () => {
    open();

    expect(closeTab()).toBe(true); // true = tidak dicegah
    await userEvent.click(screen.getByText("Pindah"));
    expect(screen.getByText("Halaman lain")).toBeInTheDocument();
  });

  it("asks before leaving and keeps the page when the user stays", async () => {
    const router = open();
    await userEvent.click(screen.getByText("Ubah"));
    await userEvent.click(screen.getByText("Pindah"));

    expect(await screen.findByRole("dialog", { name: "Leave without saving?" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Keep editing" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(router.state.location.pathname).toBe("/form");
  });

  it("leaves when the user confirms", async () => {
    open();
    await userEvent.click(screen.getByText("Ubah"));
    await userEvent.click(screen.getByText("Pindah"));
    await userEvent.click(await screen.findByRole("button", { name: "Leave" }));

    expect(await screen.findByText("Halaman lain")).toBeInTheDocument();
  });

  it("lets the browser warn when the tab is closed or reloaded", async () => {
    open();
    await userEvent.click(screen.getByText("Ubah"));

    expect(closeTab()).toBe(false); // false = dicegah, browser menampilkan peringatan
  });
});
