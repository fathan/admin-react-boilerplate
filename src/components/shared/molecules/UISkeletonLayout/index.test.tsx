import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import { renderWithProviders } from "@/test/test-utils";
import UISkeletonLayout, { type SkeletonLayoutVariant } from ".";

const VARIANTS: SkeletonLayoutVariant[] = ["list", "card", "table", "form", "profile", "stats", "article", "chat"];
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
});
