import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIGradientScroller from ".";

/** jsdom tidak menghitung ukuran: 300px terlihat dari isi selebar 900px. */
const setup = (scrollLeft: number, direction: "ltr" | "rtl" = "ltr") => {
  renderWithProviders(
    <div style={{ direction }}>
      <UIGradientScroller>
        <a href="/a">Isi</a>
      </UIGradientScroller>
    </div>
  );
  const viewport = screen.getByText("Isi").parentElement!.parentElement!;
  viewport.style.direction = direction;
  Object.defineProperties(viewport, {
    clientWidth: { value: 300 },
    scrollWidth: { value: 900 },
    scrollLeft: { value: scrollLeft, writable: true },
  });
  const scrollTo = vi.spyOn(viewport, "scrollTo").mockImplementation(() => undefined);
  fireEvent.scroll(viewport);
  const getArrow = (side: string) => document.querySelector(`[data-scroll="${side}"]`)!;
  return { scrollTo, getArrow };
};

describe("UIGradientScroller", () => {
  beforeEach(() => vi.restoreAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it.each([
    [0, "false", "true"],
    [200, "true", "true"],
    [600, "true", "false"],
    [-600, "true", "false"],
  ])("only shows arrows where there is more, at %i", (scrollLeft, start, end) => {
    const { getArrow } = setup(scrollLeft);

    expect(getArrow("start")).toHaveAttribute("data-visible", start);
    expect(getArrow("end")).toHaveAttribute("data-visible", end);
  });

  it("scrolls towards the arrow, all the way when little is left", () => {
    const { scrollTo, getArrow } = setup(200);

    fireEvent.click(getArrow("end"));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 388 });
    fireEvent.click(getArrow("start"));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0 });
  });

  it("scrolls the other way in RTL", () => {
    const { scrollTo, getArrow } = setup(-200, "rtl");

    fireEvent.click(getArrow("end"));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: -388 });
  });
});
