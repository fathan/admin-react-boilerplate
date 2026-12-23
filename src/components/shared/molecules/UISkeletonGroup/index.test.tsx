import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import { renderWithProviders } from "@/test/test-utils";

import UISkeletonGroup from ".";

const bones = () => [...document.querySelectorAll<HTMLElement>(".chakra-skeleton")];

describe("UISkeletonGroup", () => {
  it("styles every skeleton inside it, unless one sets its own", () => {
    renderWithProviders(
      <UISkeletonGroup
        color="#dbeafe"
        duration={3}
        skeleton={
          <>
            <BaseSkeleton variant="circle" />
            <BaseSkeleton variant="rect" color="#fee2e2" duration={1} />
          </>
        }
      />
    );
    const [inherited, own] = bones();
    expect(inherited).toHaveStyle({ backgroundColor: "#dbeafe", "--duration": "3s" });
    expect(own).toHaveStyle({ backgroundColor: "#fee2e2", "--duration": "1s" });
  });

  it("turns Chakra tokens into theme variables, and gives shine two colors", () => {
    renderWithProviders(
      <UISkeletonGroup animation="shine" color="blue.subtle" highlightColor="#ffffff" skeleton={<BaseSkeleton lines={1} />} />
    );
    const style = bones()[0]!.style;
    expect(style.getPropertyValue("--start-color")).toBe("var(--chakra-colors-blue-subtle)");
    expect(style.getPropertyValue("--end-color")).toBe("#ffffff");
  });

  it("only calls a content function once the data is there", () => {
    const source: { user?: { name: string } } = {};
    const content = () => <p>{source.user!.name}</p>;
    const { rerender } = renderWithProviders(
      <UISkeletonGroup isLoading skeleton={<BaseSkeleton />}>{content}</UISkeletonGroup>
    );
    expect(screen.getByRole("status")).toHaveTextContent("Memuat data");

    source.user = { name: "Rani" };
    rerender(<UISkeletonGroup isLoading={false} skeleton={<BaseSkeleton />}>{content}</UISkeletonGroup>);
    expect(screen.getByText("Rani")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("keeps its place without being seen or announced during the delay", () => {
    renderWithProviders(<UISkeletonGroup delay={5000} skeleton={<BaseSkeleton />} />);
    expect(screen.getByRole("status")).not.toHaveTextContent("Memuat data");
    expect(bones()[0]!.closest(".invisible")).not.toBeNull();
  });
});
