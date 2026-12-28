import { useRef } from "react";
import { act, render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { usePageTransition } from "./usePageTransition";

const animate = vi.fn(() => ({ cancel: vi.fn() }));

const Page = () => {
  const ref = useRef<HTMLElement>(null);
  usePageTransition(ref);
  return <main ref={ref} />;
};

const open = () => {
  const router = createMemoryRouter([{ path: "*", element: <Page /> }], { initialEntries: ["/dashboard"] });
  render(<RouterProvider router={router} />);
  return router;
};

describe("usePageTransition", () => {
  beforeEach(() => {
    animate.mockClear();
    Object.assign(HTMLElement.prototype, { animate });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(HTMLElement.prototype, "animate");
  });

  it("fades only when another page is opened", async () => {
    const router = open();
    expect(animate).not.toHaveBeenCalled();

    await act(() => router.navigate("/tags"));
    expect(animate).toHaveBeenCalledOnce();

    await act(() => router.navigate("/tags?page=2"));
    expect(animate).toHaveBeenCalledOnce();
  });

  it("respects reduced motion", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const router = open();

    await act(() => router.navigate("/tags"));

    expect(animate).not.toHaveBeenCalled();
  });
});
