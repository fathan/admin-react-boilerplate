import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppApprovalFlow, { type ApprovalStep } from ".";
import { getStepStates } from "./utils";

const steps: ApprovalStep[] = [
  { id: "a", title: "Atasan", approver: { name: "Dimas" }, decision: "approved", note: "Oke" },
  { id: "b", title: "Keuangan", approver: { name: "Lia" } },
  { id: "c", title: "Direktur", approver: { name: "Sari" } },
];

describe("getStepStates", () => {
  it("activates only the first undecided step", () => {
    expect(getStepStates(steps)).toEqual(["approved", "current", "waiting"]);
  });

  it("stops after a rejection", () => {
    expect(getStepStates([{ decision: "rejected" }, {}, {}])).toEqual(["rejected", "skipped", "skipped"]);
  });
});

describe("AppApprovalFlow", () => {
  it("hides the actions from people who cannot decide", () => {
    renderWithProviders(<AppApprovalFlow steps={steps} onDecide={vi.fn()} />);
    expect(screen.getByText("Menunggu persetujuan")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Setujui" })).not.toBeInTheDocument();
  });

  it("approves the current step", async () => {
    const onDecide = vi.fn();
    renderWithProviders(<AppApprovalFlow steps={steps} canDecide onDecide={onDecide} />);

    await userEvent.click(screen.getByRole("button", { name: "Setujui" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Setujui" }));

    expect(onDecide).toHaveBeenCalledWith("b", "approved", "");
  });

  it("requires a reason to reject and keeps it when saving fails", async () => {
    const onDecide = vi.fn().mockRejectedValue(new Error("offline"));
    renderWithProviders(<AppApprovalFlow steps={steps} canDecide onDecide={onDecide} />);

    await userEvent.click(screen.getByRole("button", { name: "Tolak" }));
    const dialog = await screen.findByRole("dialog");
    const submit = within(dialog).getByRole("button", { name: "Tolak" });

    await userEvent.click(submit);
    expect(within(dialog).getByText("Alasan penolakan wajib diisi")).toBeInTheDocument();
    expect(onDecide).not.toHaveBeenCalled();

    await userEvent.type(within(dialog).getByRole("textbox"), "Kurang lengkap");
    await userEvent.click(submit);
    expect(onDecide).toHaveBeenCalledWith("b", "rejected", "Kurang lengkap");
    await waitFor(() => expect(within(dialog).getByText(/gagal disimpan/)).toBeInTheDocument());
    expect(within(dialog).getByRole("textbox")).toHaveValue("Kurang lengkap");
  });
});
