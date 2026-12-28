import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppChatRoom, { type AppChatRoomProps, type ChatMessage } from ".";

const me = { id: "me", name: "Rani" };
const tika = { id: "tika", name: "Tika" };
const messages: ChatMessage[] = [
  { id: "1", author: tika, text: "Halo semua", sentAt: "2026-03-09T09:00:00" },
  { id: "2", author: tika, text: "Rapat jam 10", sentAt: "2026-03-10T09:00:00", isPinned: true },
  { id: "3", author: tika, text: "Di ruang Merapi", sentAt: "2026-03-10T09:01:00" },
  { id: "4", text: "Dimas bergabung", sentAt: "2026-03-10T09:02:00" },
  { id: "5", author: me, text: "Siap, rapat jam 10", sentAt: "2026-03-10T09:03:00", replyToId: "2" },
];

const setup = (props: Partial<AppChatRoomProps> = {}) => {
  const callbacks = { onSend: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };
  const element = (extra: Partial<AppChatRoomProps> = {}) => (
    <AppChatRoom title="Tim Produk" currentUser={me} messages={messages} {...callbacks} {...props} {...extra} />
  );
  const { rerender } = renderWithProviders(element());
  return { ...callbacks, update: (extra: Partial<AppChatRoomProps>) => rerender(element(extra)) };
};

const bubble = (text: string) => {
  const found = screen.getAllByRole("article").find((article) => within(article).queryAllByText(text).length > 0);
  if (!found) throw new Error(`Pesan "${text}" tidak ada`);
  return within(found);
};
const openMenu = (text: string) => userEvent.click(bubble(text).getByRole("button", { name: "Aksi pesan" }));

describe("AppChatRoom", () => {
  it("separates days and groups consecutive messages", () => {
    setup();

    expect(screen.getByText("Senin, 9 Maret 2026")).toBeInTheDocument();
    expect(screen.getByText("Selasa, 10 Maret 2026")).toBeInTheDocument();
    expect(screen.getByText("Dimas bergabung")).toBeInTheDocument();
    expect(bubble("Halo semua").getByText("Tika")).toBeInTheDocument();
    expect(bubble("Di ruang Merapi").queryByText("Tika")).not.toBeInTheDocument();
  });

  it("opens the profile from the name", async () => {
    const onProfileClick = vi.fn();
    setup({ onProfileClick });

    const name = screen.getByRole("button", { name: "Tim Produk" });
    expect(name).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(name);

    expect(onProfileClick).toHaveBeenCalledOnce();
  });

  it("sends a reply and leaves reply mode", async () => {
    const { onSend } = setup();

    await openMenu("Halo semua");
    await userEvent.click(await screen.findByRole("menuitem", { name: "Balas" }));
    expect(screen.getByText("Membalas Tika")).toBeInTheDocument();

    await userEvent.type(screen.getByRole("textbox"), "Hai{Enter}");
    expect(onSend).toHaveBeenCalledWith({ text: "Hai", files: [], replyToId: "1" });
    await waitFor(() => expect(screen.queryByText("Membalas Tika")).not.toBeInTheDocument());
  });

  it("allows editing and deleting own messages only, and keeps the draft", async () => {
    const { onEdit } = setup();
    await userEvent.type(screen.getByRole("textbox"), "Draf");

    await openMenu("Halo semua");
    await screen.findByRole("menuitem", { name: "Balas" });
    expect(screen.queryByRole("menuitem", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Hapus" })).not.toBeInTheDocument();
    await userEvent.keyboard("{Escape}");

    await openMenu("Siap, rapat jam 10");
    await userEvent.click(await screen.findByRole("menuitem", { name: "Edit" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Edit pesan" }), "!{Enter}");
    expect(onEdit).toHaveBeenCalledWith("5", "Siap, rapat jam 10!");
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Tulis pesan" })).toHaveValue("Draf"));
  });

  it("deletes only after confirmation, and explains a failure", async () => {
    const onDelete = vi.fn().mockRejectedValueOnce(new Error("gagal")).mockResolvedValueOnce(undefined);
    setup({ onDelete });

    await openMenu("Siap, rapat jam 10");
    await userEvent.click(await screen.findByRole("menuitem", { name: "Hapus" }));
    const dialog = within(await screen.findByRole("dialog"));
    expect(onDelete).not.toHaveBeenCalled();

    await userEvent.click(dialog.getByRole("button", { name: "Hapus" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent("gagal dihapus");
    await userEvent.click(dialog.getByRole("button", { name: "Hapus" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("searches from the newest match and moves between matches", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Cari pesan" }));
    await userEvent.type(screen.getByRole("searchbox"), "jam 10");

    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
  });

  it("counts new messages while reading older ones", async () => {
    const { update } = setup();
    const log = screen.getByRole("log");
    Object.defineProperties(log, {
      scrollHeight: { configurable: true, value: 1000 },
      clientHeight: { configurable: true, value: 200 },
    });
    const scrollTo = (top: number) => {
      log.scrollTop = top;
      fireEvent.scroll(log);
    };
    scrollTo(800);
    scrollTo(100);
    await screen.findByRole("button", { name: "Ke pesan terbaru" });

    update({ messages: [...messages, { id: "6", author: tika, text: "Baru", sentAt: "2026-03-10T09:10:00" }] });
    const button = await screen.findByRole("button", { name: "1 pesan baru, ke pesan terbaru" });
    expect(log.scrollTop).toBe(100);

    await userEvent.click(button);
    expect(log.scrollTop).toBe(1000);
  });

  it("keeps following when the content grows below the newest message", () => {
    setup();
    const log = screen.getByRole("log");
    Object.defineProperties(log, {
      scrollHeight: { configurable: true, value: 1000 },
      clientHeight: { configurable: true, value: 200 },
    });
    log.scrollTop = 700;
    fireEvent.scroll(log);

    expect(screen.queryByRole("button", { name: "Ke pesan terbaru" })).not.toBeInTheDocument();
  });

  it("scrolls to a message chosen elsewhere", () => {
    const { update } = setup();
    const log = screen.getByRole("log");
    Object.defineProperties(log, {
      scrollHeight: { configurable: true, value: 1000 },
      clientHeight: { configurable: true, value: 200 },
    });
    vi.spyOn(log, "getBoundingClientRect").mockReturnValue({ top: 0 } as DOMRect);
    const target = log.querySelector('[data-message-id="1"]');
    if (!target) throw new Error("Pesan tidak ada");
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue({ top: -700 } as DOMRect);

    update({ focusMessageId: "1" });
    // Dari dasar (1000) naik 700, lalu 100 lagi supaya pesannya di tengah
    expect(log.scrollTop).toBe(200);
  });

  it("shows a back button only when it has somewhere to go", async () => {
    const onBack = vi.fn();
    const { update } = setup();
    expect(screen.queryByRole("button", { name: "Kembali ke daftar chat" })).not.toBeInTheDocument();

    update({ onBack });
    await userEvent.click(screen.getByRole("button", { name: "Kembali ke daftar chat" }));
    expect(onBack).toHaveBeenCalled();
  });

  it("is read only without callbacks", () => {
    setup({ onSend: undefined, onEdit: undefined, onDelete: undefined });

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
