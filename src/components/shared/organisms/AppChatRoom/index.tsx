import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, Copy, Pencil, Pin, Reply, Search, Star, Trash2 } from "lucide-react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseChatDivider from "@/components/shared/atoms/BaseChatDivider";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import type { ChatImage } from "@/components/shared/molecules/UIChatAttachment";
import UIChatBubble from "@/components/shared/molecules/UIChatBubble";
import UIChatInput, { type UIChatInputProps } from "@/components/shared/molecules/UIChatInput";
import type { UIDropdownMenuItem } from "@/components/shared/molecules/UIDropdownMenu";
import UISkeletonLayout from "@/components/shared/molecules/UISkeletonLayout";
import AppDialog from "@/components/shared/organisms/AppDialog";
import AppImageViewer from "@/components/shared/organisms/AppImageViewer";
import { toaster } from "@/components/ui/toaster";

import { ChatSearch } from "./ChatSearch";
import type { ChatDraft, ChatMessage, ChatUser } from "./types";
import { useChatScroll } from "./useChatScroll";
import { formatDayLabel, getSummary, isContinuation, isNewDay } from "./utils";

export type { ChatDraft, ChatMessage, ChatUser } from "./types";

export interface AppChatRoomProps {
  /** Pesan dari yang terlama. */
  messages: ChatMessage[];
  /** Pengguna yang login. Pesannya tampil di kanan. */
  currentUser: ChatUser;
  title: string;
  /** Keterangan di bawah judul, mis. `"Online"` atau `"5 anggota"`. */
  subtitle?: ReactNode;
  avatar?: string;
  /** Tombol kembali ke daftar. Di dalam `UIChatLayout`, hanya tampil saat daftarnya tersembunyi. */
  onBack?: () => void;
  /** Jika diisi, nama dan foto di atas bisa diklik, mis. untuk membuka `AppChatProfile`. */
  onProfileClick?: () => void;
  isProfileOpen?: boolean;
  /** Tombol tambahan di kanan atas. */
  headerActions?: ReactNode;
  /** Kosongkan untuk mode baca saja. */
  onSend?: (draft: ChatDraft) => void | Promise<void>;
  onEdit?: (id: string, text: string) => void | Promise<void>;
  /** Dipanggil setelah pengguna mengonfirmasi. */
  onDelete?: (id: string) => void | Promise<void>;
  onReact?: (id: string, emoji: string) => void;
  onPin?: (id: string, isPinned: boolean) => void;
  onStar?: (id: string, isStarred: boolean) => void;
  onRetry?: (id: string) => void;
  /** Default: hanya pengirimnya sendiri. Izin tetap harus dicek di server. */
  canModify?: (message: ChatMessage) => boolean;
  /** Orang yang sedang mengetik. */
  typingUsers?: ChatUser[];
  onTyping?: () => void;
  /** Nama yang ditebalkan saat disebut dengan `@`. */
  members?: ChatUser[];
  /** Batas "Pesan baru". Percakapan terbuka di pesan ini. */
  firstUnreadId?: string;
  /** Gulir ke pesan ini dan sorot sebentar, mis. dari hasil pencarian di `AppChatList`. */
  focusMessageId?: string;
  /** Jika diisi, tombol untuk memuat pesan lama tampil di atas. */
  onLoadOlder?: () => void;
  isLoadingOlder?: boolean;
  isLoading?: boolean;
  /** Pengaturan kolom tulis, mis. `hasAttachments` dan `accept`. */
  inputProps?: Pick<UIChatInputProps, "hasAttachments" | "accept" | "maxFileSize" | "maxFiles" | "maxLength" | "label">;
  /** Potong pesan panjang setelah sekian baris. Default: `12`. */
  maxLines?: number;
  emptyText?: string;
  /** Tentukan tingginya di sini. Default: `"h-[36rem]"`. */
  className?: string;
}

const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toaster.create({ title: "Pesan disalin", type: "success" });
  } catch {
    toaster.create({ title: "Pesan tidak bisa disalin", type: "error" });
  }
};

/**
 * Organism: ruang percakapan lengkap, untuk dua orang maupun grup.
 * Data dipegang pemakainya: perbarui `messages` setelah setiap callback.
 */
const AppChatRoom = ({
  messages,
  currentUser,
  title,
  subtitle,
  avatar,
  onBack,
  onProfileClick,
  isProfileOpen = false,
  headerActions,
  onSend,
  onEdit,
  onDelete,
  onReact,
  onPin,
  onStar,
  onRetry,
  canModify = (message) => message.author?.id === currentUser.id,
  typingUsers = [],
  onTyping,
  members = [],
  firstUnreadId,
  focusMessageId,
  onLoadOlder,
  isLoadingOlder = false,
  isLoading = false,
  inputProps,
  maxLines = 12,
  emptyText = "Belum ada pesan. Mulai percakapan dengan mengirim pesan pertama.",
  className = "h-[36rem]",
}: AppChatRoomProps) => {
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [viewer, setViewer] = useState<{ images: ChatImage[]; index: number } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);

  const { listRef, contentRef, handleScroll, isAtBottom, newCount, highlightedId, scrollToBottom, scrollToMessage } =
    useChatScroll(messages, currentUser.id, firstUnreadId);

  useEffect(() => {
    if (focusMessageId) scrollToMessage(focusMessageId);
  }, [focusMessageId, scrollToMessage]);

  const messagesById = useMemo(() => new Map(messages.map((message) => [message.id, message])), [messages]);
  const mentionNames = useMemo(() => members.map((member) => member.name), [members]);
  const replying = replyingId ? messagesById.get(replyingId) : undefined;
  const editing = editingId ? messagesById.get(editingId) : undefined;
  const pinned = messages.filter((message) => message.isPinned && !message.isDeleted).pop();

  const findMatches = (value: string) => {
    const search = value.trim().toLowerCase();
    return search ? messages.filter(({ text, isDeleted, author }) => author && !isDeleted && text?.toLowerCase().includes(search)) : [];
  };
  const matches = findMatches(query);

  const goToMatch = (list: ChatMessage[], index: number) => {
    setMatchIndex(index);
    const match = list[index];
    if (match) scrollToMessage(match.id);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    const found = findMatches(value);
    // Mulai dari yang terbaru
    goToMatch(found, Math.max(found.length - 1, 0));
  };

  const closeSearch = () => {
    setIsSearching(false);
    setQuery("");
  };

  const startReply = (id: string) => {
    setEditingId(null);
    setReplyingId(id);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await onDelete?.(deletingId);
      if (replyingId === deletingId) setReplyingId(null);
      if (editingId === deletingId) setEditingId(null);
      setDeletingId(null);
    } catch {
      setDeleteError("Pesan gagal dihapus. Coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  };

  const getMenuItems = (message: ChatMessage): UIDropdownMenuItem[] => {
    const { id, text, isPinned = false, isStarred = false } = message;
    const isModifiable = canModify(message);
    const icon = "h-4 w-4";

    return [
      { value: "reply", label: "Balas", icon: <Reply className={icon} />, onSelect: () => startReply(id), hidden: !onSend },
      { value: "copy", label: "Salin teks", icon: <Copy className={icon} />, onSelect: () => void copyText(text ?? ""), hidden: !text },
      {
        value: "star",
        label: isStarred ? "Hapus bintang" : "Beri bintang",
        icon: <Star className={icon} />,
        onSelect: () => onStar?.(id, !isStarred),
        hidden: !onStar,
      },
      {
        value: "pin",
        label: isPinned ? "Lepas sematan" : "Sematkan",
        icon: <Pin className={icon} />,
        onSelect: () => onPin?.(id, !isPinned),
        hidden: !onPin,
      },
      {
        value: "edit",
        label: "Edit",
        icon: <Pencil className={icon} />,
        onSelect: () => {
          setReplyingId(null);
          setEditingId(id);
        },
        hidden: !onEdit || !text || !isModifiable,
      },
      {
        value: "delete",
        label: "Hapus",
        icon: <Trash2 className={icon} />,
        color: "fg.error",
        onSelect: () => {
          setDeleteError("");
          setDeletingId(id);
        },
        hidden: !onDelete || !isModifiable,
      },
    ];
  };

  const renderMessage = (message: ChatMessage, isGrouped: boolean) => {
    const { id, author, text, attachments, replyToId } = message;
    if (!author) return <BaseChatDivider variant="system">{text}</BaseChatDivider>;

    const original = replyToId ? messagesById.get(replyToId) : undefined;
    const images = attachments?.filter((item): item is ChatImage => item.type === "image") ?? [];

    return (
      <UIChatBubble
        direction={author.id === currentUser.id ? "outgoing" : "incoming"}
        author={author}
        isGrouped={isGrouped}
        sentAt={message.sentAt}
        status={message.status}
        onRetry={onRetry && (() => onRetry(id))}
        replyTo={
          replyToId
            ? {
                name: original?.author?.name ?? "Pesan",
                text: getSummary(original),
                onClick: original && (() => scrollToMessage(original.id)),
              }
            : undefined
        }
        attachments={attachments}
        onOpenImage={(index) => setViewer({ images, index })}
        mentions={mentionNames}
        highlight={query}
        // Hasil pencarian bisa berada di bagian yang terpotong
        maxLines={query.trim() ? undefined : maxLines}
        isEdited={message.isEdited}
        isDeleted={message.isDeleted}
        isForwarded={message.isForwarded}
        isPinned={message.isPinned}
        isStarred={message.isStarred}
        isHighlighted={highlightedId === id}
        reactions={message.reactions}
        onReact={onReact && ((emoji) => onReact(id, emoji))}
        readBy={message.readBy}
        menuItems={getMenuItems(message)}
      >
        {text}
      </UIChatBubble>
    );
  };

  return (
    <section
      aria-label={`Percakapan ${title}`}
      className={`flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-dark-surface ${className}`}
    >
      <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 dark:border-white/10">
        {onBack && (
          <span className="-ml-2 [@container_(min-width:44rem)]:hidden">
            <BaseIconButton ariaLabel="Kembali ke daftar chat" size="sm" variant="ghost" icon={<ArrowLeft />} onClick={onBack} />
          </span>
        )}
        <div
          className={`relative flex min-w-0 flex-1 items-center gap-3 rounded-lg ${
            onProfileClick ? "transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-white/5" : ""
          }`}
        >
          <BaseAvatar name={title} src={avatar} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold">
              {onProfileClick ? (
                // `after` melebarkan area kliknya ke foto dan keterangan
                <button
                  type="button"
                  onClick={onProfileClick}
                  aria-expanded={isProfileOpen}
                  className="cursor-pointer outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-digital-blue-500"
                >
                  {title}
                </button>
              ) : (
                title
              )}
            </h3>
            {subtitle && <div className="truncate text-xs text-gray-600 dark:text-gray-400">{subtitle}</div>}
          </div>
        </div>
        <BaseIconButton
          ariaLabel="Cari pesan"
          size="sm"
          variant="ghost"
          icon={<Search />}
          aria-expanded={isSearching}
          onClick={() => (isSearching ? closeSearch() : setIsSearching(true))}
        />
        {headerActions}
      </header>

      {isSearching && (
        <ChatSearch
          query={query}
          onQueryChange={handleQueryChange}
          index={Math.min(matchIndex, Math.max(matches.length - 1, 0))}
          total={matches.length}
          onMove={(step) => {
            if (matches.length) goToMatch(matches, (matchIndex + step + matches.length) % matches.length);
          }}
          onClose={closeSearch}
        />
      )}

      {pinned && (
        <button
          type="button"
          onClick={() => scrollToMessage(pinned.id)}
          className="flex cursor-pointer items-center gap-3 border-b border-gray-200 px-4 py-2 text-left text-xs hover:bg-gray-50 dark:border-white/10 dark:hover:bg-white/5"
        >
          <Pin className="h-4 w-4 shrink-0 text-digital-blue-600 dark:text-digital-blue-300" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block font-semibold">Pesan tersemat</span>
            <span className="block truncate text-gray-600 dark:text-gray-400">{getSummary(pinned)}</span>
          </span>
        </button>
      )}

      <div className="relative min-h-0 flex-1">
        <div
          ref={listRef}
          role="log"
          aria-label={`Pesan ${title}`}
          onScroll={handleScroll}
          // Supaya bisa digulir dengan keyboard
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className="h-full overflow-y-auto overflow-x-hidden focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-digital-blue-500 [overflow-anchor:none]"
        >
          <div ref={contentRef} className="flex flex-col p-4">
            {isLoading ? (
              <UISkeletonLayout variant="chat" count={6} label="Memuat pesan" />
            ) : (
              <>
                {onLoadOlder && (
                  <div className="flex justify-center pb-2">
                    <BaseButton size="xs" variant="ghost" isLoading={isLoadingOlder} onClick={onLoadOlder}>
                      Muat pesan sebelumnya
                    </BaseButton>
                  </div>
                )}

                {messages.length === 0 && (
                  <p className="py-16 text-center text-sm text-gray-600 dark:text-gray-400">{emptyText}</p>
                )}

                {messages.map((message, index) => {
                  const previous = messages[index - 1];
                  const isUnreadStart = message.id === firstUnreadId;
                  const isGrouped = !isUnreadStart && isContinuation(message, previous);

                  return (
                    <Fragment key={message.id}>
                      {isNewDay(message, previous) && (
                        <div className="py-3">
                          <BaseChatDivider>{formatDayLabel(message.sentAt)}</BaseChatDivider>
                        </div>
                      )}
                      {isUnreadStart && (
                        <div className="py-3">
                          <BaseChatDivider variant="unread">Pesan baru</BaseChatDivider>
                        </div>
                      )}
                      <div data-message-id={message.id} className={isGrouped ? "pt-1" : "pt-4"}>
                        {renderMessage(message, isGrouped)}
                      </div>
                    </Fragment>
                  );
                })}

                {typingUsers.map((user) => (
                  <div key={user.id} className="pt-4">
                    <UIChatBubble author={user} isTyping />
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {!isAtBottom && !isLoading && (
          <button
            type="button"
            aria-label={newCount ? `${newCount} pesan baru, ke pesan terbaru` : "Ke pesan terbaru"}
            onClick={scrollToBottom}
            className="absolute bottom-3 right-4 flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 text-xs font-semibold shadow-md dark:border-white/15 dark:bg-dark-raised"
          >
            {newCount > 0 && <span className="tabular-nums">{newCount} baru</span>}
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {onSend && (
        <div className="border-t border-gray-200 p-3 dark:border-white/10">
          {editing && onEdit && (
            <UIChatInput
              key={editing.id}
              autoFocus
              label="Edit pesan"
              maxLength={inputProps?.maxLength}
              defaultValue={editing.text}
              context={{ title: "Mengedit pesan", text: getSummary(editing) }}
              onCancel={() => setEditingId(null)}
              onSubmit={async (text) => {
                if (text !== editing.text) await onEdit(editing.id, text);
                setEditingId(null);
              }}
            />
          )}
          {/* Tetap terpasang saat mengedit, supaya pesan yang belum dikirim tidak hilang */}
          <div hidden={!!editing}>
            <UIChatInput
              {...inputProps}
              isDisabled={isLoading}
              onTyping={onTyping}
              context={
                replying && { title: `Membalas ${replying.author?.name ?? "pesan"}`, text: getSummary(replying) }
              }
              onCancel={replying && (() => setReplyingId(null))}
              onSubmit={async (text, files) => {
                await onSend({ text, files, replyToId: replying?.id });
                setReplyingId(null);
              }}
            />
          </div>
        </div>
      )}

      <AppImageViewer
        images={viewer?.images ?? []}
        index={viewer?.index ?? 0}
        onIndexChange={(index) => setViewer((current) => current && { ...current, index })}
        open={!!viewer}
        onOpenChange={(open) => {
          if (!open) setViewer(null);
        }}
      />

      <AppDialog
        open={!!deletingId}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingId(null);
        }}
        variant="danger"
        title="Hapus pesan?"
        description="Pesan yang dihapus tidak bisa dikembalikan."
        confirmText="Hapus"
        cancelText="Batal"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
      >
        {deleteError && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {deleteError}
          </p>
        )}
      </AppDialog>
    </section>
  );
};

export default AppChatRoom;
