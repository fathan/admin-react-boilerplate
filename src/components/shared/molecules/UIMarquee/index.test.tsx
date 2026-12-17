import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIMarquee from ".";

describe("UIMarquee", () => {
  it("is a named region that contains every child", () => {
    renderWithProviders(
      <UIMarquee ariaLabel="Mitra kami">
        <span>Alfa</span>
        <span>Beta</span>
      </UIMarquee>
    );

    const region = screen.getByRole("region", { name: "Mitra kami" });
    expect(region).toHaveTextContent("Alfa");
    expect(region).toHaveTextContent("Beta");
  });

  it("stops moving while paused", () => {
    renderWithProviders(
      <UIMarquee ariaLabel="Mitra kami" isPaused>
        <span>Alfa</span>
      </UIMarquee>
    );

    expect(screen.getByRole("region", { name: "Mitra kami" })).toHaveAttribute("data-paused");
  });
});
