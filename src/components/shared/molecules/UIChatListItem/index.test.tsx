import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIChatListItem, { type ChatConversation, type UIChatListItemProps } from ".";

const base: ChatConversation = {
  id: "tim",
  name: "Tim Produk",
  isGroup: true,
  lastMessage: { sentAt: "2020-03-10T09:00:00", text: "Rapat jam 10", authorName: "Tika" },
};

const setup = (conversation: Partial<ChatConversation> = {}, props: Partial<UIChatListItemProps> = {}) =>
  renderWithProviders(<UIChatListItem conversation={{ ...base, ...conversation }} onSelect={vi.fn()} {...props} />);

describe("UIChatListItem", () => {
  it("names the sender in groups only", () => {
    const { unmount } = setup();
    expect(screen.getByText("Tika:")).toBeInTheDocument();
    unmount();

    setup({ isGroup: false });
    expect(screen.queryByText("Tika:")).not.toBeInTheDocument();
  });

  it("puts typing before the draft, and the draft before the last message", () => {
    const { unmount } = setup({ draft: "Nanti ya", typingNames: ["Tika"] });
    expect(screen.getByText("Tika sedang mengetik")).toBeInTheDocument();
    expect(screen.queryByText("Nanti ya")).not.toBeInTheDocument();
    unmount();

    setup({ draft: "Nanti ya" });
    expect(screen.getByText("Nanti ya")).toBeInTheDocument();
    expect(screen.queryByText("Rapat jam 10")).not.toBeInTheDocument();
  });

  it("hides the draft of the open conversation", () => {
    setup({ draft: "Nanti ya" }, { isActive: true });

    expect(screen.getByText("Rapat jam 10")).toBeInTheDocument();
  });

  it("describes attachments and never shows deleted text", () => {
    const { unmount } = setup({ lastMessage: { sentAt: "2020-03-10T09:00:00", attachmentType: "image" } });
    expect(screen.getByText("Gambar")).toBeInTheDocument();
    unmount();

    setup({ lastMessage: { sentAt: "2020-03-10T09:00:00", text: "Rahasia", isDeleted: true } });
    expect(screen.getByText("Pesan ini telah dihapus")).toBeInTheDocument();
    expect(screen.queryByText("Rahasia")).not.toBeInTheDocument();
  });

  it("caps the count, but reads the real number aloud", () => {
    setup({ unreadCount: 120 });

    expect(screen.getByText("99+")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /120 pesan belum dibaca/ })).toBeInTheDocument();
  });

  it("survives an invalid date", () => {
    setup({ lastMessage: { sentAt: "rusak", text: "Halo" } });

    expect(screen.getByText("Halo")).toBeInTheDocument();
  });

  it("keeps its name when compact", () => {
    setup({ unreadCount: 2 }, { isCompact: true, isActive: true });

    expect(screen.getByRole("button", { name: /Tim Produk.*2 pesan belum dibaca/ })).toHaveAttribute("aria-current", "true");
  });
});
