import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";

import UISkeletonAuto from ".";

const Card = ({ name }: { name: string }) => (
  <article>
    <h3>{name}</h3>
    <button type="button">Pesan</button>
  </article>
);

const setup = (props: Partial<React.ComponentProps<typeof UISkeletonAuto>> = {}) =>
  renderWithProviders(<UISkeletonAuto sample={<Card name="Contoh nama" />} {...props} />);
const mask = () => document.querySelector<HTMLElement>(".skeleton-auto")!;

describe("UISkeletonAuto", () => {
  it("repeats the sample in the given container", () => {
    setup({ count: 3, sampleClassName: "grid" });
    expect(mask()).toHaveClass("grid");
    expect(mask().querySelectorAll("article")).toHaveLength(3);
  });

  it("hides the sample from screen readers and the keyboard", () => {
    setup();
    expect(screen.getByRole("status")).toHaveTextContent("Memuat data");
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(mask()).toHaveAttribute("inert");
  });

  it("shows the real content once loaded", () => {
    setup({ isLoading: false, children: <Card name="Rani" /> });
    expect(screen.getByRole("heading", { name: "Rani" })).toBeInTheDocument();
    expect(mask()).toBeNull();
  });

  it("passes on the animation and color", () => {
    setup({ animation: "shine", color: "#dbeafe", duration: 4 });
    expect(mask()).toHaveAttribute("data-animation", "shine");
    expect(mask().style.getPropertyValue("--skeleton-base")).toBe("#dbeafe");
    expect(mask().style.getPropertyValue("--skeleton-duration")).toBe("4s");
  });
});
