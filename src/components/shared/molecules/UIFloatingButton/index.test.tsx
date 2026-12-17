import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIFloatingButton from ".";

describe("UIFloatingButton", () => {
  it("is named by its label and calls onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithProviders(<UIFloatingButton label="Tambah data" icon={<svg />} onClick={onClick} />);

    await user.click(screen.getByRole("button", { name: "Tambah data" }));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Tambah data")).not.toBeInTheDocument();
  });

  it("shows the label as text when extended", () => {
    renderWithProviders(<UIFloatingButton label="Tambah data" icon={<svg />} isExtended />);

    expect(screen.getByText("Tambah data")).toBeVisible();
  });

  it("opens its actions and runs the chosen one", async () => {
    const user = userEvent.setup();
    const onUpload = vi.fn();
    renderWithProviders(
      <UIFloatingButton
        label="Buat"
        icon={<svg />}
        actions={[
          { value: "folder", label: "Folder baru" },
          { value: "upload", label: "Unggah berkas", onClick: onUpload },
        ]}
      />
    );

    const trigger = screen.getByRole("button", { name: "Buat" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    await user.click(await screen.findByRole("menuitem", { name: "Unggah berkas" }));

    expect(onUpload).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  });
});
