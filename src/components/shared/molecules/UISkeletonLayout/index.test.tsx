import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import { renderWithProviders } from "@/test/test-utils";
import UISkeletonLayout, { type SkeletonLayoutVariant } from ".";
import { DEFAULT_COUNT } from "./layouts";

const VARIANTS = Object.keys(DEFAULT_COUNT) as SkeletonLayoutVariant[];
const countSkeletons = () => document.querySelectorAll(".chakra-skeleton").length;

describe("UISkeletonLayout", () => {
  it.each(VARIANTS)("announces loading for %s", (variant) => {
    renderWithProviders(<UISkeletonLayout variant={variant} />);

    expect(screen.getByRole("status")).toHaveTextContent("Memuat data");
    expect(countSkeletons()).toBeGreaterThan(0);
  });

  it("follows count and columns, header included", () => {
    renderWithProviders(<UISkeletonLayout variant="table" count={2} columns={3} />);
    expect(countSkeletons()).toBe(9);
  });

  it("shows the content once loaded", () => {
    renderWithProviders(<UISkeletonLayout variant="list" isLoading={false}>Data</UISkeletonLayout>);

    expect(screen.getByText("Data")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

describe("BaseSkeleton around content", () => {
  it("keeps hidden content unreachable until it is loaded", () => {
    const content = <button type="button">Bayar</button>;
    const { rerender } = renderWithProviders(<BaseSkeleton>{content}</BaseSkeleton>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("Bayar").closest("[inert]")).not.toBeNull();

    rerender(<BaseSkeleton isLoading={false}>{content}</BaseSkeleton>);
    expect(screen.getByRole("button", { name: "Bayar" })).toBeInTheDocument();
  });

  it("can shorten the last line and keep an aspect ratio", () => {
    renderWithProviders(
      <>
        <BaseSkeleton lines={2} lastLineWidth="25%" />
        <BaseSkeleton variant="rect" aspectRatio={2} />
      </>
    );
    expect(countSkeletons()).toBe(3);
    const [, last, image] = document.querySelectorAll(".chakra-skeleton");
    expect(last).toHaveStyle({ width: "25%" });
    expect(image).toHaveStyle({ aspectRatio: "2" });
  });
});
