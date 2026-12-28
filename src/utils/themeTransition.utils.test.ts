import { afterEach, describe, expect, it, vi } from "vitest";

import { runThemeTransition } from "./themeTransition.utils";

const root = document.documentElement;

const mockBrowser = ({ reducedMotion = false } = {}) => {
  let finish = () => {};
  const startViewTransition = vi.fn((update: () => void) => {
    update();
    return { ready: Promise.resolve(), finished: new Promise<void>((resolve) => (finish = resolve)) };
  });
  const animate = vi.fn();
  Object.assign(document, { startViewTransition });
  Object.assign(root, { animate });
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: reducedMotion } as MediaQueryList);
  return { startViewTransition, animate, finish: () => finish() };
};

describe("runThemeTransition", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(document, "startViewTransition");
    Reflect.deleteProperty(root, "animate");
  });

  it("changes the theme directly in browsers without view transitions", () => {
    const apply = vi.fn();
    runThemeTransition(apply);
    expect(apply).toHaveBeenCalledOnce();
  });

  it("respects reduced motion", () => {
    const { startViewTransition } = mockBrowser({ reducedMotion: true });
    const apply = vi.fn();

    runThemeTransition(apply);

    expect(apply).toHaveBeenCalledOnce();
    expect(startViewTransition).not.toHaveBeenCalled();
  });

  it("spreads from the chosen element and cleans up afterwards", async () => {
    const { animate, finish } = mockBrowser();
    const button = document.body.appendChild(document.createElement("button"));
    button.getBoundingClientRect = () => new DOMRect(90, 40, 20, 20);
    button.focus();
    const apply = vi.fn();

    runThemeTransition(apply);
    expect(apply).toHaveBeenCalledOnce();
    expect(root).toHaveAttribute("data-theme-transition");

    await vi.waitFor(() => expect(animate).toHaveBeenCalledOnce());
    expect(animate.mock.calls[0]![0].clipPath[0]).toBe("circle(0 at 100px 50px)");

    finish();
    await vi.waitFor(() => expect(root).not.toHaveAttribute("data-theme-transition"));
    button.remove();
  });
});
