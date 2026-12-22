import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UICommentForm from ".";

describe("UICommentForm", () => {
  it("sends trimmed text and clears the field", async () => {
    const onSubmit = vi.fn();
    renderWithProviders(<UICommentForm onSubmit={onSubmit} />);
    const input = screen.getByLabelText("Tulis komentar");

    expect(screen.getByRole("button", { name: "Kirim" })).toBeDisabled();
    await userEvent.type(input, "  halo  ");
    await userEvent.click(screen.getByRole("button", { name: "Kirim" }));

    expect(onSubmit).toHaveBeenCalledWith("halo");
    await waitFor(() => expect(input).toHaveValue(""));
  });

  it("sends with Ctrl + Enter and cancels with Escape", async () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    renderWithProviders(<UICommentForm onSubmit={onSubmit} onCancel={onCancel} />);

    await userEvent.type(screen.getByLabelText("Tulis komentar"), "halo{Control>}{Enter}{/Control}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await userEvent.type(screen.getByLabelText("Tulis komentar"), "{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("keeps the text when sending fails", async () => {
    renderWithProviders(<UICommentForm onSubmit={() => Promise.reject(new Error("offline"))} />);
    await userEvent.type(screen.getByLabelText("Tulis komentar"), "halo");
    await userEvent.click(screen.getByRole("button", { name: "Kirim" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("gagal dikirim");
    expect(screen.getByLabelText("Tulis komentar")).toHaveValue("halo");
  });
});
