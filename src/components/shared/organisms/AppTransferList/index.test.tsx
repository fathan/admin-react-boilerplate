import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppTransferList, { type TransferItem } from ".";

const items: TransferItem[] = [
  { value: "a", label: "Apel" },
  { value: "b", label: "Belimbing" },
  { value: "c", label: "Ceri", disabled: true },
  { value: "d", label: "Duku" },
];

const panel = (name: string) => within(screen.getByRole("group", { name }));

describe("AppTransferList", () => {
  it("moves checked items to the right and back", async () => {
    const onChange = vi.fn();
    renderWithProviders(<AppTransferList items={items} defaultValue={["d"]} onChange={onChange} />);

    await userEvent.click(panel("Tersedia").getByLabelText("Belimbing"));
    await userEvent.click(screen.getByRole("button", { name: "Pindahkan 1 item ke Dipilih" }));
    expect(onChange).toHaveBeenLastCalledWith(["d", "b"]);
    expect(panel("Dipilih").getByLabelText("Belimbing")).not.toBeChecked();

    await userEvent.click(panel("Dipilih").getByLabelText("Duku"));
    await userEvent.click(screen.getByRole("button", { name: "Pindahkan 1 item ke Tersedia" }));
    expect(onChange).toHaveBeenLastCalledWith(["b"]);
  });

  it("selects all without locked items", async () => {
    const onChange = vi.fn();
    renderWithProviders(<AppTransferList items={items} onChange={onChange} />);

    await userEvent.click(screen.getByLabelText("Pilih semua di Tersedia"));
    await userEvent.click(screen.getByRole("button", { name: "Pindahkan 3 item ke Dipilih" }));
    expect(onChange).toHaveBeenCalledWith(["a", "b", "d"]);
  });

  it("selects only what the search shows", async () => {
    renderWithProviders(<AppTransferList items={items} />);
    await userEvent.type(screen.getByLabelText("Cari di Tersedia"), "apel");
    await waitFor(() => expect(panel("Tersedia").queryByLabelText("Duku")).not.toBeInTheDocument());

    await userEvent.click(screen.getByLabelText("Pilih semua di Tersedia"));
    expect(screen.getByRole("button", { name: "Pindahkan 1 item ke Dipilih" })).toBeEnabled();
  });

  it("follows the controlled value", async () => {
    renderWithProviders(<AppTransferList items={items} value={["a"]} />);
    await userEvent.click(panel("Tersedia").getByLabelText("Duku"));
    await userEvent.click(screen.getByRole("button", { name: "Pindahkan 1 item ke Dipilih" }));
    expect(panel("Dipilih").queryByLabelText("Duku")).not.toBeInTheDocument();
  });
});
