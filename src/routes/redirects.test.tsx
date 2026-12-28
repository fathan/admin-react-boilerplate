import { createMemoryRouter, type RouteObject } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { privateRoutes } from "./private";

vi.mock("./lazyPage", () => ({ lazyPage: () => async () => ({ Component: () => null }) }));

describe("index redirects", () => {
  // Halaman perantara akan tampil kosong sesaat dan memutus transisi halaman
  it.each([
    ["/", "/dashboard"],
    ["/categories", "/categories/list"],
    ["/pos", "/pos/cashier"],
    ["/documentations", "/documentations/button/basic"],
  ])("opens %s as %s in one navigation", async (from, to) => {
    const router = createMemoryRouter([{ path: "/start" }, privateRoutes as RouteObject], {
      initialEntries: ["/start"],
    });
    const visited: string[] = [];
    router.subscribe(({ location }) => visited.push(location.pathname));

    await router.navigate(from);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe(to));

    expect([...new Set(visited)]).toEqual(["/start", to]);
  });
});
