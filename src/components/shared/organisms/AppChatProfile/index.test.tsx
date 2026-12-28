import { useState } from "react";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { ChatMessage } from "@/components/shared/organisms/AppChatRoom";
import { renderWithProviders } from "@/test/test-utils";
import AppChatProfile, { type AppChatProfileProps } from ".";
import { getSharedItems } from "./utils";

const tika = { id: "tika", name: "Tika" };
const image = (alt: string) => ({ type: "image" as const, src: `https://example.com/${alt}.jpg`, alt });
const messages: ChatMessage[] = [
  { id: "1", author: tika, sentAt: 1, attachments: [image("lama")], text: "Lihat https://example.com/tamu, ya." },
  { id: "2", author: tika, sentAt: 2, attachments: [image("baru"), { type: "file", name: "denah.pdf", size: 1000 }] },
  { id: "3", author: tika, sentAt: 3, attachments: [image("dihapus")], isDeleted: true },
];

const setup = (props: Partial<AppChatProfileProps> = {}) => {
  const callbacks = { onClose: vi.fn(), onMute: vi.fn(), onBlock: vi.fn(), onDelete: vi.fn() };
  renderWithProviders(<AppChatProfile name="Tika" {...callbacks} {...props} />);
  return callbacks;
};

describe("getSharedItems", () => {
  it("collects newest first, without deleted messages", () => {
    const { images, files, links } = getSharedItems(messages);

    expect(images.map(({ alt }) => alt)).toEqual(["baru", "lama"]);
    expect(files.map(({ name }) => name)).toEqual(["denah.pdf"]);
    expect(links).toEqual([{ url: "https://example.com/tamu", title: "example.com/tamu" }]);
  });
});

describe("AppChatProfile", () => {
  it("shows the contact and what was shared", async () => {
    setup({ messages, fields: [{ label: "Email", value: "tika@example.com", href: "mailto:tika@example.com" }] });

    expect(screen.getByRole("complementary", { name: "Info kontak Tika" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "tika@example.com" })).toHaveAttribute("href", "mailto:tika@example.com");
    expect(screen.getAllByRole("button", { name: /Buka gambar/ })).toHaveLength(2);

    await userEvent.click(screen.getByRole("tab", { name: "File (1)" }));
    expect(await screen.findByText("denah.pdf")).toBeInTheDocument();
  });

  it("asks before blocking, but not before unblocking", async () => {
    const { onBlock } = setup();

    await userEvent.click(screen.getByRole("button", { name: "Blokir" }));
    expect(onBlock).not.toHaveBeenCalled();
    const dialog = await screen.findByRole("dialog", { name: "Blokir Tika?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Blokir" }));
    expect(onBlock).toHaveBeenCalledWith(true);
  });

  it("unblocks directly", async () => {
    const { onBlock } = setup({ isBlocked: true });
    await userEvent.click(screen.getByRole("button", { name: "Buka blokir" }));
    expect(onBlock).toHaveBeenCalledWith(false);
  });

  it("lists group members and opens everyone but yourself", async () => {
    const onSelectMember = vi.fn();
    setup({ isGroup: true, members: [{ id: "me", name: "Rani" }, tika], currentUserId: "me", onSelectMember });

    expect(screen.getByText("Anda")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Anda/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Tika/ }));

    expect(onSelectMember).toHaveBeenCalledWith("tika");
    expect(screen.getByRole("button", { name: "Keluar dari grup" })).toBeInTheDocument();
  });

  it("takes the focus, and gives it back when closed with Escape", async () => {
    const Demo = () => {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setIsOpen(true)}>
            Buka
          </button>
          {isOpen && <AppChatProfile name="Tika" onClose={() => setIsOpen(false)} />}
        </>
      );
    };
    renderWithProviders(<Demo />);

    await userEvent.click(screen.getByRole("button", { name: "Buka" }));
    expect(screen.getByRole("button", { name: "Tutup profil" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("complementary")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Buka" })).toHaveFocus();
  });
});
