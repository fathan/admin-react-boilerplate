import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppChatList, { type AppChatListProps, type ChatConversation } from ".";
import { toChatPreview } from "./utils";

const at = (day: number) => `2026-03-${String(day).padStart(2, "0")}T09:00:00`;
const conversations: ChatConversation[] = [
  { id: "tika", name: "Tika", lastMessage: { sentAt: at(5), text: "Undangan sudah dikirim" } },
  { id: "tim", name: "Tim Produk", isGroup: true, unreadCount: 3, lastMessage: { sentAt: at(8), text: "Rapat" } },
  { id: "dimas", name: "Dimas", isPinned: true, lastMessage: { sentAt: at(1), text: "Oke" } },
  { id: "lama", name: "Vendor Lama", isArchived: true, unreadCount: 1, lastMessage: { sentAt: at(9), text: "Tagihan" } },
];

const setup = (props: Partial<AppChatListProps> = {}) => {
  const callbacks = {
    onSelect: vi.fn(),
    onMarkRead: vi.fn(),
    onPin: vi.fn(),
    onMute: vi.fn(),
    onArchive: vi.fn(),
    onDelete: vi.fn(),
  };
  const element = (extra: Partial<AppChatListProps> = {}) => (
    <AppChatList conversations={conversations} {...callbacks} {...props} {...extra} />
  );
  const { rerender } = renderWithProviders(element());
  return { ...callbacks, update: (extra: Partial<AppChatListProps>) => rerender(element(extra)) };
};

const rows = () => [...document.querySelectorAll<HTMLElement>("[data-chat-row]")];
const rowNames = () =>
  rows().map((row) => conversations.find(({ name }) => row.textContent?.includes(name))?.id);
const row = (name: string) => {
  const found = rows().find((item) => item.textContent?.includes(name));
  if (!found) throw new Error(`Percakapan "${name}" tidak ada`);
  return found;
};
const chooseMenu = async (trigger: string, item: string) => {
  await userEvent.click(screen.getByRole("button", { name: trigger }));
  await userEvent.click(await screen.findByRole("menuitem", { name: item }));
};

afterEach(() => vi.unstubAllGlobals());

describe("AppChatList", () => {
  it("puts pinned first, then the newest, and leaves archived out", () => {
    setup();

    expect(rowNames()).toEqual(["dimas", "tim", "tika"]);
    expect(within(screen.getByRole("list", { name: "Percakapan yang disematkan" })).getAllByRole("listitem")).toHaveLength(1);
  });

  it("changes the order from the menu", async () => {
    setup();
    await chooseMenu("Pengaturan daftar", "Nama A–Z");

    expect(rowNames()).toEqual(["dimas", "tika", "tim"]);
  });

  it("opens a conversation and marks the active one", async () => {
    const { onSelect } = setup({ activeId: "tika" });
    await userEvent.click(row("Tim Produk"));

    expect(onSelect).toHaveBeenCalledWith("tim", undefined);
    expect(row("Undangan")).toHaveAttribute("aria-current", "true");
  });

  it("keeps an opened conversation in the unread filter after it is read", async () => {
    const { update } = setup();
    await userEvent.click(screen.getByRole("button", { name: /^Belum dibaca/ }));
    expect(rowNames()).toEqual(["tim"]);

    await userEvent.click(row("Tim Produk"));
    const read = conversations.map((item) => ({ ...item, unreadCount: 0 }));
    update({ conversations: read });
    expect(rowNames()).toEqual(["tim"]);

    await userEvent.click(screen.getByRole("button", { name: "Semua" }));
    await userEvent.click(screen.getByRole("button", { name: /^Belum dibaca/ }));
    expect(rowNames()).toEqual([]);
  });

  it("searches names and messages, and opens a matching message", async () => {
    const onSearch = vi.fn();
    const { onSelect, update } = setup({ onSearch });
    await userEvent.type(screen.getByRole("textbox", { name: "Cari chat atau pesan" }), "undangan");
    await waitFor(() => expect(rowNames()).toEqual(["tika"]));
    expect(onSearch).toHaveBeenLastCalledWith("undangan");

    update({
      messageResults: [
        { id: "m1", conversationId: "tim", conversationName: "Tim Produk", text: "Cek undangan", sentAt: at(2) },
      ],
    });
    await userEvent.click(within(screen.getByRole("list", { name: "Pesan yang cocok" })).getByRole("button"));
    expect(onSelect).toHaveBeenCalledWith("tim", "m1");
  });

  it("explains an empty search", async () => {
    setup();
    await userEvent.type(screen.getByRole("textbox", { name: "Cari chat" }), "zzz");

    expect(await screen.findByText("Tidak ditemukan")).toBeInTheDocument();
  });

  it("opens the archive and restores from it", async () => {
    const { onArchive } = setup();
    await userEvent.click(screen.getByRole("button", { name: /Diarsipkan/ }));
    expect(rowNames()).toEqual(["lama"]);

    await chooseMenu("Aksi untuk Vendor Lama", "Keluarkan dari arsip");
    expect(onArchive).toHaveBeenCalledWith(["lama"], false);

    await userEvent.click(screen.getByRole("button", { name: "Kembali ke semua chat" }));
    expect(rowNames()).toHaveLength(3);
  });

  it("toggles to the opposite of the current state", async () => {
    const { onPin, onMarkRead } = setup();
    await chooseMenu("Aksi untuk Dimas", "Lepas sematan");
    expect(onPin).toHaveBeenCalledWith(["dimas"], false);

    await chooseMenu("Aksi untuk Dimas", "Tandai belum dibaca");
    expect(onMarkRead).toHaveBeenCalledWith(["dimas"], false);
  });

  it("marks everything outside the archive as read", async () => {
    const { onMarkRead } = setup();
    await chooseMenu("Pengaturan daftar", "Tandai semua dibaca");

    expect(onMarkRead).toHaveBeenCalledWith(["tim"], true);
  });

  it("acts on several conversations at once", async () => {
    const { onMute, onSelect } = setup();
    await chooseMenu("Pengaturan daftar", "Pilih percakapan");
    const toolbar = within(screen.getByRole("toolbar"));
    expect(toolbar.getByRole("button", { name: "Bisukan" })).toBeDisabled();

    await userEvent.click(screen.getByRole("checkbox", { name: /Tim Produk/ }));
    await userEvent.click(screen.getByRole("checkbox", { name: /Dimas/ }));
    expect(toolbar.getByText("2 dipilih")).toBeInTheDocument();
    await userEvent.click(toolbar.getByRole("button", { name: "Bisukan" }));

    expect([...(onMute.mock.calls[0]?.[0] ?? [])].sort()).toEqual(["dimas", "tim"]);
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
  });

  it("deletes only after confirmation, and explains a failure", async () => {
    const onDelete = vi.fn().mockRejectedValueOnce(new Error("gagal")).mockResolvedValueOnce(undefined);
    setup({ onDelete });
    await chooseMenu("Aksi untuk Dimas", "Hapus");
    const dialog = within(await screen.findByRole("dialog"));
    expect(onDelete).not.toHaveBeenCalled();

    await userEvent.click(dialog.getByRole("button", { name: "Hapus" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent("gagal dihapus");
    await userEvent.click(dialog.getByRole("button", { name: "Hapus" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onDelete).toHaveBeenLastCalledWith(["dimas"]);
  });

  it("moves between rows with the arrow keys", async () => {
    setup();
    row("Dimas").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(row("Tim Produk")).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(row("Undangan")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(row("Dimas")).toHaveFocus();
  });

  it("hides actions without a callback", () => {
    setup({ onMarkRead: undefined, onPin: undefined, onMute: undefined, onArchive: undefined, onDelete: undefined });

    expect(screen.queryByRole("button", { name: /^Aksi untuk/ })).not.toBeInTheDocument();
  });

  it("shows loading, error, and empty states", async () => {
    const onRetry = vi.fn();
    const { update } = setup({ isLoading: true });
    expect(screen.getByText("Memuat percakapan")).toBeInTheDocument();

    update({ isLoading: false, conversations: [], error: new Error("Server mati"), onRetry });
    await userEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(onRetry).toHaveBeenCalled();

    update({ isLoading: false, conversations: [] });
    expect(screen.getByText("Belum ada percakapan")).toBeInTheDocument();

    update({ isLoading: false, error: new Error("Server mati") });
    expect(rowNames()).toHaveLength(3);
  });

  it("loads more by itself once per page, even after a failure", () => {
    let intersect = () => undefined as void;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          intersect = () => callback([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect() {}
      }
    );
    const onLoadMore = vi.fn();
    const { update } = setup({ onLoadMore });
    intersect();
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    update({ isLoadingMore: true });
    update({ isLoadingMore: false });
    intersect();
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    update({ conversations: [...conversations, { id: "baru", name: "Baru" }] });
    intersect();
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });
});

it("turns a room message into a preview", () => {
  const author = { id: "tika", name: "Tika Ramadhani" };
  const file = { type: "file" as const, name: "denah.pdf" };

  expect(toChatPreview({ id: "1", author, sentAt: at(1), attachments: [file] }, "rani")).toMatchObject({
    text: "denah.pdf",
    authorName: "Tika",
    isMine: false,
    attachmentType: "file",
  });
});
