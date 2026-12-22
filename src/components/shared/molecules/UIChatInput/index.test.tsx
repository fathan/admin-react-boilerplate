import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIChatInput, { type UIChatInputProps } from ".";

const setup = (props: Partial<UIChatInputProps> = {}) => {
  const onSubmit = vi.fn<UIChatInputProps["onSubmit"]>();
  renderWithProviders(<UIChatInput onSubmit={onSubmit} {...props} />);
  return { onSubmit, input: screen.getByRole("textbox") };
};

describe("UIChatInput", () => {
  beforeAll(() => {
    URL.createObjectURL ??= () => "blob:test";
    URL.revokeObjectURL ??= () => undefined;
  });

  it("sends with Enter and adds a line with Shift + Enter", async () => {
    const { onSubmit, input } = setup();

    await userEvent.type(input, "  Baris 1{Shift>}{Enter}{/Shift}Baris 2{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("Baris 1\nBaris 2", []);
    expect(input).toHaveValue("");
  });

  it("does not send an empty message", async () => {
    const { onSubmit, input } = setup();

    await userEvent.type(input, "   {Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Kirim" })).toBeDisabled();
  });

  it("keeps the message when sending fails", async () => {
    const { input } = setup({ onSubmit: () => Promise.reject(new Error("gagal")) });

    await userEvent.type(input, "Halo{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("Pesan gagal dikirim");
    expect(input).toHaveValue("Halo");
  });

  it("inserts an emoji at the cursor", async () => {
    const { input } = setup({ defaultValue: "AB" });
    (input as HTMLTextAreaElement).setSelectionRange(1, 1);

    await userEvent.click(screen.getByRole("button", { name: "Sisipkan emoji" }));
    await userEvent.click(await screen.findByRole("button", { name: "Emoji 🎉" }));
    expect(input).toHaveValue("A🎉B");
  });

  it("checks files, lets them be removed, and sends without text", async () => {
    const { onSubmit } = setup({ hasAttachments: true, accept: "image/*,.pdf", maxFileSize: 5 });
    const pdf = new File(["abc"], "a.pdf", { type: "application/pdf" });
    const png = new File(["abc"], "b.png", { type: "image/png" });
    const picker = screen.getByLabelText("Pilih file");

    await userEvent.upload(picker, [pdf, png]);
    await userEvent.upload(picker, new File(["terlalu besar"], "c.pdf", { type: "application/pdf" }));
    expect(screen.getByRole("alert")).toHaveTextContent("c.pdf lebih besar");

    await userEvent.click(screen.getByRole("button", { name: "Hapus a.pdf" }));
    await userEvent.click(screen.getByRole("button", { name: "Kirim" }));
    expect(onSubmit).toHaveBeenCalledWith("", [png]);
  });

  it("cancels with Escape", async () => {
    const onCancel = vi.fn();
    const { input } = setup({ context: { title: "Membalas Tika", text: "Halo" }, onCancel });

    await userEvent.type(input, "{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
