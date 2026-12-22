import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import BaseCard from ".";

describe("BaseCard", () => {
  it("works with the keyboard when clickable", async () => {
    const onClick = vi.fn();
    render(
      <BaseCard clickable onClick={onClick}>
        Isi kartu <input aria-label="Catatan" />
      </BaseCard>
    );

    screen.getByRole("button").focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);

    screen.getByLabelText("Catatan").focus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("is not a button when it is not clickable", () => {
    render(<BaseCard onClick={vi.fn()}>Isi kartu</BaseCard>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
