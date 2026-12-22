import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIChatBubble from ".";

const author = { name: "Tika" };

describe("UIChatBubble", () => {
  it("shows the sender, text and time of an incoming message", () => {
    renderWithProviders(<UIChatBubble author={author} sentAt="2026-03-10T09:41:00">Halo</UIChatBubble>);

    expect(screen.getByRole("article", { name: "Pesan dari Tika" })).toHaveTextContent("Halo");
    expect(screen.getByText("Tika")).toBeInTheDocument();
    expect(screen.getByText("09:41")).toBeInTheDocument();
  });

  it("hides the name when grouped, and ignores an invalid time", () => {
    renderWithProviders(<UIChatBubble author={author} isGrouped sentAt="bukan tanggal">Halo</UIChatBubble>);

    expect(screen.queryByText("Tika")).not.toBeInTheDocument();
    expect(document.querySelector("time")).toBeNull();
  });

  it("offers a retry only for a failed outgoing message", async () => {
    const onRetry = vi.fn();
    const { rerender } = renderWithProviders(
      <UIChatBubble direction="outgoing" status="sent" onRetry={onRetry}>Halo</UIChatBubble>
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(<UIChatBubble direction="outgoing" status="failed" onRetry={onRetry}>Halo</UIChatBubble>);
    await userEvent.click(screen.getByRole("button", { name: "Kirim ulang" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("announces who is typing instead of the message", () => {
    renderWithProviders(<UIChatBubble author={author} isTyping>Halo</UIChatBubble>);

    expect(screen.getByRole("status")).toHaveTextContent("Tika sedang mengetik");
    expect(screen.queryByText("Halo")).not.toBeInTheDocument();
  });

  it("makes reactions clickable only with onReact", async () => {
    const onReact = vi.fn();
    const reactions = [{ emoji: "👍", count: 2, isMine: true }];
    const { rerender } = renderWithProviders(<UIChatBubble reactions={reactions}>Halo</UIChatBubble>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(<UIChatBubble reactions={reactions} onReact={onReact}>Halo</UIChatBubble>);
    const button = screen.getByRole("button", { name: "Reaksi 👍, 2" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(button);
    expect(onReact).toHaveBeenCalledWith("👍");
  });
});

describe("UIChatBubble text", () => {
  it("links web addresses only, without the closing punctuation", () => {
    renderWithProviders(<UIChatBubble>{"Cek https://contoh.com/a?b=1. Bukan javascript:alert(1)"}</UIChatBubble>);

    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveAttribute("href", "https://contoh.com/a?b=1");
    expect(screen.getByRole("link")).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("marks mentions by their longest name, and search words with special characters", () => {
    renderWithProviders(
      <UIChatBubble mentions={["Rani", "Rani Kusuma"]} highlight="(cek)">
        Halo @Rani Kusuma, tolong (CEK) ya
      </UIChatBubble>
    );

    expect(screen.getByText("@Rani Kusuma")).toHaveClass("font-semibold");
    expect(screen.getByText("(CEK)").tagName).toBe("MARK");
  });

  it("collapses long text", async () => {
    const height = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(500);
    renderWithProviders(<UIChatBubble maxLines={3}>Panjang</UIChatBubble>);

    await userEvent.click(screen.getByRole("button", { name: "Selengkapnya" }));
    expect(screen.getByRole("button", { name: "Lebih sedikit" })).toHaveAttribute("aria-expanded", "true");
    height.mockRestore();
  });
});

describe("UIChatBubble actions", () => {
  it("picks a reaction, replies, and opens the menu", async () => {
    const onReact = vi.fn();
    const onReply = vi.fn();
    const onSelect = vi.fn();
    renderWithProviders(
      <UIChatBubble onReact={onReact} onReply={onReply} menuItems={[{ value: "copy", label: "Salin", onSelect }]}>
        Halo
      </UIChatBubble>
    );

    await userEvent.click(screen.getByRole("button", { name: "Beri reaksi" }));
    await userEvent.click(await screen.findByRole("button", { name: "Emoji 👍" }));
    expect(onReact).toHaveBeenCalledWith("👍");

    await userEvent.click(screen.getByRole("button", { name: "Balas" }));
    expect(onReply).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole("button", { name: "Aksi pesan" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Salin" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("hides everything about a deleted message", () => {
    renderWithProviders(
      <UIChatBubble
        isDeleted
        isEdited
        onReply={vi.fn()}
        reactions={[{ emoji: "👍", count: 1 }]}
        attachments={[{ type: "file", name: "rahasia.pdf" }]}
      >
        Rahasia
      </UIChatBubble>
    );

    expect(screen.getByText("Pesan ini telah dihapus")).toBeInTheDocument();
    expect(screen.queryByText(/rahasia/i)).not.toBeInTheDocument();
    expect(screen.queryByText("Diedit")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
