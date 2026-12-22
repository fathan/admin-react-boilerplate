import { createEvent, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIHover3DCard, { type UIHover3DCardProps } from ".";

const setup = (props: Partial<UIHover3DCardProps> = {}) => {
  renderWithProviders(<UIHover3DCard {...props}>Isi</UIHover3DCard>);
  const card = screen.getByText("Isi");
  const area = card.parentElement!;
  vi.spyOn(area, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 200, 100));

  // jsdom tidak meneruskan koordinat dan jenis pointer ke PointerEvent
  const move = (clientX: number, clientY: number, pointerType = "mouse") => {
    const event = createEvent.pointerMove(area);
    Object.entries({ clientX, clientY, pointerType }).forEach(([key, value]) =>
      Object.defineProperty(event, key, { value })
    );
    fireEvent(area, event);
  };
  const tilt = () => [card.style.getPropertyValue("--card-rotate-x"), card.style.getPropertyValue("--card-rotate-y")];

  return { area, move, tilt };
};

const mockReducedMotion = (matches: boolean) =>
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches } as MediaQueryList);

describe("UIHover3DCard", () => {
  afterEach(() => vi.restoreAllMocks());

  it("tilts up to maxTilt at the corner and returns when the pointer leaves", () => {
    mockReducedMotion(false);
    const { area, move, tilt } = setup({ maxTilt: 10 });

    move(200, 0);
    expect(tilt()).toEqual(["10.00deg", "10.00deg"]);

    fireEvent.pointerLeave(area);
    expect(tilt()).toEqual(["0deg", "0deg"]);
  });

  it("reverses the direction", () => {
    mockReducedMotion(false);
    const { move, tilt } = setup({ maxTilt: 10, isReversed: true });

    move(200, 0);
    expect(tilt()).toEqual(["-10.00deg", "-10.00deg"]);
  });

  it("stays flat for touch, when disabled, and with reduced motion", () => {
    mockReducedMotion(false);
    const touch = setup();
    touch.move(200, 0, "touch");
    expect(touch.tilt()).toEqual(["", ""]);
    document.body.innerHTML = "";

    const disabled = setup({ isDisabled: true });
    disabled.move(200, 0);
    expect(disabled.tilt()).toEqual(["", ""]);
    document.body.innerHTML = "";

    mockReducedMotion(true);
    const reduced = setup();
    reduced.move(200, 0);
    expect(reduced.tilt()).toEqual(["", ""]);
  });
});
