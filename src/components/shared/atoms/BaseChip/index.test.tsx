import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import BaseChip from ".";

describe("BaseChip", () => {
  it("shows only its label by default", () => {
    renderWithProviders(<BaseChip>React</BaseChip>);

    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows an icon next to the label", () => {
    renderWithProviders(<BaseChip icon={<svg data-testid="icon" />}>Aktif</BaseChip>);

    expect(screen.getByTestId("icon")).toBeInTheDocument();
  });

  it("shows the first letter of the avatar name when it has no image", () => {
    renderWithProviders(<BaseChip avatar={{ name: "Budi Santoso" }}>Anggota</BaseChip>);

    expect(screen.getByText("B")).toBeInTheDocument();
  });

  it("calls onDismiss from a button named after the label", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    renderWithProviders(<BaseChip onDismiss={onDismiss}>TypeScript</BaseChip>);

    await user.click(screen.getByRole("button", { name: "Hapus TypeScript" }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("accepts a custom name for the dismiss button", () => {
    renderWithProviders(
      <BaseChip dismissLabel="Remove filter" onDismiss={vi.fn()}>
        <strong>Filter</strong>
      </BaseChip>
    );

    expect(screen.getByRole("button", { name: "Remove filter" })).toBeInTheDocument();
  });
});
