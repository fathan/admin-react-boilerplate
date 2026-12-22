import { screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { lazyPage } from "@/routes/lazyPage";
import { renderWithProviders } from "@/test/test-utils";
import ErrorPage from "./ErrorPage";

const reload = vi.fn();

const openMissingPage = () =>
  renderWithProviders(
    <RouterProvider
      router={createMemoryRouter([
        { path: "/", errorElement: <ErrorPage />, lazy: lazyPage(() => Promise.reject(new TypeError("Failed to fetch"))) },
      ])}
    />
  );

describe("ErrorPage for a page that could not be downloaded", () => {
  beforeEach(() => {
    sessionStorage.clear();
    reload.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubGlobal("location", { ...window.location, reload });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("reloads once, then shows the message instead of looping", async () => {
    const { unmount } = openMissingPage();
    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    unmount();

    openMissingPage();
    expect(await screen.findByRole("button", { name: "Muat ulang" })).toBeInTheDocument();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("does not reload while offline", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    openMissingPage();

    expect(await screen.findByRole("button", { name: "Muat ulang" })).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
  });
});
