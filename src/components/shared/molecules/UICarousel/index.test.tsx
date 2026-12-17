import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UICarousel from ".";

const slides = ["Satu", "Dua", "Tiga"].map((text) => <p key={text}>{text}</p>);

describe("UICarousel", () => {
  it("turns every child into a named slide", () => {
    renderWithProviders(<UICarousel ariaLabel="Promo">{slides}</UICarousel>);

    expect(screen.getByRole("region", { name: "Promo" })).toBeInTheDocument();
    expect(screen.getByLabelText("Slide 1 dari 3")).toHaveTextContent("Satu");
    expect(screen.getByLabelText("Slide 3 dari 3")).toHaveTextContent("Tiga");
  });

  it("has arrows and can hide them", () => {
    const { unmount } = renderWithProviders(<UICarousel ariaLabel="Promo">{slides}</UICarousel>);
    expect(screen.getByRole("button", { name: "Slide sebelumnya" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Slide berikutnya" })).toBeInTheDocument();
    unmount();

    renderWithProviders(
      <UICarousel ariaLabel="Promo" showArrows={false} showIndicators={false}>
        {slides}
      </UICarousel>
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("can be paused when it plays automatically", () => {
    renderWithProviders(
      <UICarousel ariaLabel="Promo" autoplayDelay={3000}>
        {slides}
      </UICarousel>
    );

    expect(screen.getByRole("button", { name: "Hentikan putar otomatis" })).toBeInTheDocument();
  });
});
