import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  ListChecks,
  MailOpen,
  MessageCircleDashed,
  MessageSquareDot,
  MoreVertical,
  Pin,
  PinOff,
  SquarePen,
  Trash2,
} from "lucide-react";

import BaseCountBadge from "@/components/shared/atoms/BaseCountBadge";
import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import UIChatListItem, { type ChatConversation } from "@/components/shared/molecules/UIChatListItem";
import { isUnread } from "@/components/shared/molecules/UIChatListItem/utils";
import UIDropdownMenu, { type UIDropdownMenuItem } from "@/components/shared/molecules/UIDropdownMenu";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import UIFilterChips from "@/components/shared/molecules/UIFilterChips";
import UISearchField from "@/components/shared/molecules/UISearchField";
import UISkeletonLayout from "@/components/shared/molecules/UISkeletonLayout";
import AppDialog from "@/components/shared/organisms/AppDialog";
import { toaster } from "@/components/ui/toaster";

import { LoadMore } from "./LoadMore";
import { MessageResults } from "./MessageResults";
import { SelectionBar } from "./SelectionBar";
import type { ChatListFilter, ChatListSort, ChatMessageResult } from "./types";
import { DEFAULT_FILTERS, matchesQuery, sortConversations } from "./utils";

export type { ChatConversation, ChatLabel, ChatPreview } from "@/components/shared/molecules/UIChatListItem";
export type { ChatListFilter, ChatListSort, ChatMessageResult } from "./types";

type BulkAction = (ids: string[], value: boolean) => void | Promise<void>;

export interface AppChatListProps {
  /** Urutannya bebas, daftar ini yang mengurutkan. */
  conversations: ChatConversation[];
  /** Percakapan yang sedang terbuka. */
  activeId?: string;
  /** `messageId` terisi jika yang diklik adalah pesan di hasil pencarian. */
  onSelect: (id: string, messageId?: string) => void;
  /** Default: `"Chat"`. */
  title?: string;
  /** Menampilkan tombol percakapan baru. */
  onCreate?: () => void;
  /** Tombol tambahan di kanan atas. */
  headerActions?: ReactNode;
  /** Yang pertama aktif saat dibuka. Isi `[]` untuk menyembunyikannya. Default: Semua, Belum dibaca, Grup. */
  filters?: ChatListFilter[];
  /** Urutan awal. Default: `"newest"`. */
  defaultSort?: ChatListSort;
  /**
   * Aksi di bawah menerima satu id dari menu, atau beberapa dari mode pilih.
   * Yang tidak diisi tidak tampil. Jika promise gagal, pesan error muncul.
   */
  onMarkRead?: BulkAction;
  onPin?: BulkAction;
  onMute?: BulkAction;
  onArchive?: BulkAction;
  /** Dipanggil setelah pengguna mengonfirmasi. */
  onDelete?: (ids: string[]) => void | Promise<void>;
  /** Dipanggil saat pencarian berubah, untuk mencari isi pesan di server. */
  onSearch?: (query: string) => void;
  /** Hasil pencarian isi pesan, tampil di bawah percakapan yang cocok. */
  messageResults?: ChatMessageResult[];
  isSearching?: boolean;
  /** Isi hanya jika masih ada data berikutnya. Dipanggil saat digulir sampai bawah. */
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  isLoading?: boolean;
  /** Error saat memuat daftar. */
  error?: unknown;
  onRetry?: () => void;
  /** Hanya avatar, untuk tempat yang sempit. */
  isCompact?: boolean;
  emptyText?: string;
  /** Tentukan tingginya di sini. Default: `"h-full"`. */
  className?: string;
}

const ICON = "h-4 w-4";
const SORT_LABEL: Record<ChatListSort, string> = {
  newest: "Terbaru di atas",
  unread: "Belum dibaca di atas",
  name: "Nama A–Z",
};

/** Panah, Home, dan End berpindah antarbaris. */
const handleRowKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
  const list = event.currentTarget.closest("[data-chat-list]");
  if (!list) return;
  const rows = [...list.querySelectorAll<HTMLButtonElement>("[data-chat-row]")];
  const index = rows.indexOf(event.currentTarget);
  const target = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: rows.length - 1 }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  rows[target]?.focus();
};

/**
 * Organism: daftar percakapan di samping `AppChatRoom`.
 * Data dipegang pemakainya: perbarui `conversations` setelah setiap callback.
 */
const AppChatList = ({
  conversations,
  activeId,
  onSelect,
  title = "Chat",
  onCreate,
  headerActions,
  filters = DEFAULT_FILTERS,
  defaultSort = "newest",
  onMarkRead,
  onPin,
  onMute,
  onArchive,
  onDelete,
  onSearch,
  messageResults = [],
  isSearching = false,
  onLoadMore,
  isLoadingMore = false,
  isLoading = false,
  error,
  onRetry,
  isCompact = false,
  emptyText = "Percakapan baru akan tampil di sini.",
  className = "h-full",
}: AppChatListProps) => {
  const [filterValue, setFilterValue] = useState(filters[0]?.value ?? "");
  const [sort, setSort] = useState(defaultSort);
  const [query, setQuery] = useState("");
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  // Percakapan yang dibuka dari saringan ini tetap tampil, walau sesudahnya tidak cocok lagi
  const [keptId, setKeptId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[] | null>(null);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isSelecting = selectedIds !== null && !isCompact;
  // Dalam mode ringkas kolom cari dan saringannya tidak terlihat, jadi tidak boleh ikut menyaring
  const search = isCompact ? "" : query.trim();
  const isInArchive = isArchiveOpen && !isCompact;
  const filter = isCompact || isInArchive ? undefined : filters.find(({ value }) => value === filterValue);

  const { visible, archived } = useMemo(() => {
    const archivedItems = conversations.filter((item) => item.isArchived);
    const source = isInArchive ? archivedItems : conversations.filter((item) => !item.isArchived);
    const matched = source.filter(
      (item) =>
        (!filter || filter.match(item) || item.id === keptId) && (!search || matchesQuery(item, search))
    );
    return { visible: sortConversations(matched, sort), archived: archivedItems };
  }, [conversations, isInArchive, filter, keptId, search, sort]);

  const pinned = visible.filter((item) => item.isPinned);
  const others = visible.filter((item) => !item.isPinned);
  // Hanya yang terlihat, supaya aksi tidak mengenai percakapan yang tersaring
  const selected = isSelecting ? visible.filter((item) => selectedIds.includes(item.id)) : [];
  const unreadIds = conversations.filter((item) => !item.isArchived && isUnread(item)).map((item) => item.id);
  const archivedUnread = archived.filter(isUnread).length;
  const hasBulkActions = !!(onMarkRead || onPin || onMute || onArchive || onDelete);

  const stopSelecting = () => setSelectedIds(null);

  const run = async (action: () => void | Promise<void>) => {
    try {
      await action();
    } catch {
      toaster.create({ title: "Perubahan gagal disimpan. Coba lagi.", type: "error" });
    }
  };

  const openArchive = (isOpen: boolean) => {
    setIsArchiveOpen(isOpen);
    setQuery("");
    onSearch?.("");
    stopSelecting();
  };

  const handleSelect = (id: string, messageId?: string) => {
    if (!isSelecting) {
      setKeptId(id);
      onSelect(id, messageId);
      return;
    }
    setSelectedIds((current) => {
      const ids = current ?? [];
      return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
    });
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    setDeleteError("");
    try {
      await onDelete?.(deletingIds);
      setDeletingIds([]);
      stopSelecting();
    } catch {
      setDeleteError("Percakapan gagal dihapus. Coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  };

  /** Dipakai menu satu baris dan mode pilih. Nilainya kebalikan dari keadaan sekarang. */
  const getActions = (items: ChatConversation[]): (UIDropdownMenuItem & { label: string })[] => {
    const ids = items.map((item) => item.id);
    const hasUnread = items.some(isUnread);
    const isAllPinned = items.length > 0 && items.every((item) => item.isPinned);
    const isAllMuted = items.length > 0 && items.every((item) => item.isMuted);
    const apply = (action: BulkAction | undefined, value: boolean) => () => {
      if (action) void run(() => action(ids, value));
      stopSelecting();
    };

    return [
      {
        value: "read",
        label: hasUnread ? "Tandai sudah dibaca" : "Tandai belum dibaca",
        icon: hasUnread ? <MailOpen className={ICON} /> : <MessageSquareDot className={ICON} />,
        onSelect: apply(onMarkRead, hasUnread),
        hidden: !onMarkRead,
      },
      {
        value: "pin",
        label: isAllPinned ? "Lepas sematan" : "Sematkan",
        icon: isAllPinned ? <PinOff className={ICON} /> : <Pin className={ICON} />,
        onSelect: apply(onPin, !isAllPinned),
        hidden: !onPin || isInArchive,
      },
      {
        value: "mute",
        label: isAllMuted ? "Bunyikan" : "Bisukan",
        icon: isAllMuted ? <Bell className={ICON} /> : <BellOff className={ICON} />,
        onSelect: apply(onMute, !isAllMuted),
        hidden: !onMute,
      },
      {
        value: "archive",
        label: isInArchive ? "Keluarkan dari arsip" : "Arsipkan",
        icon: isInArchive ? <ArchiveRestore className={ICON} /> : <Archive className={ICON} />,
        onSelect: apply(onArchive, !isInArchive),
        hidden: !onArchive,
      },
      {
        value: "delete",
        label: "Hapus",
        icon: <Trash2 className={ICON} />,
        color: "fg.error",
        onSelect: () => {
          setDeleteError("");
          setDeletingIds(ids);
        },
        hidden: !onDelete,
      },
    ];
  };

  const listMenuItems: UIDropdownMenuItem[] = [
    ...(Object.keys(SORT_LABEL) as ChatListSort[]).map((value) => ({
      value: `sort-${value}`,
      label: (
        <>
          {SORT_LABEL[value]}
          {sort === value && <span className="sr-only">(dipakai)</span>}
        </>
      ),
      icon: <Check className={`${ICON} ${sort === value ? "" : "invisible"}`} />,
      onSelect: () => setSort(value),
    })),
    {
      value: "read-all",
      label: "Tandai semua dibaca",
      icon: <CheckCheck className={ICON} />,
      onSelect: () => {
        if (onMarkRead) void run(() => onMarkRead(unreadIds, true));
      },
      hidden: !onMarkRead || isInArchive,
      disabled: unreadIds.length === 0,
    },
    {
      value: "select",
      label: "Pilih percakapan",
      icon: <ListChecks className={ICON} />,
      onSelect: () => setSelectedIds([]),
      hidden: !hasBulkActions,
      disabled: visible.length === 0,
    },
  ];

  const renderRows = (items: ChatConversation[], label: string) => (
    <ul aria-label={label} className="m-0 list-none p-0">
      {items.map((item) => (
        // Baris di luar layar tidak ikut digambar, supaya daftar panjang tetap ringan
        <li key={item.id} className="[contain-intrinsic-size:auto_4rem] [content-visibility:auto]">
          <UIChatListItem
            conversation={item}
            isActive={item.id === activeId}
            highlight={search}
            isCompact={isCompact}
            isSelecting={isSelecting}
            isSelected={isSelecting && selectedIds.includes(item.id)}
            menuItems={getActions([item])}
            onSelect={() => handleSelect(item.id)}
            onKeyDown={handleRowKeyDown}
          />
        </li>
      ))}
    </ul>
  );

  const heading = (text: string) => (
    <h4 className="px-3 pb-1 pt-3 text-xs font-semibold text-gray-600 dark:text-gray-400">{text}</h4>
  );

  const renderEmpty = () => {
    if (search) {
      return <BaseEmptyData title="Tidak ditemukan" description={`Tidak ada yang cocok dengan "${search}".`} />;
    }
    if (isInArchive) {
      return <BaseEmptyData icon={Archive} title="Arsip kosong" description="Percakapan yang diarsipkan tampil di sini." />;
    }
    const isFiltered = conversations.some((item) => !item.isArchived);
    return (
      <BaseEmptyData
        icon={MessageCircleDashed}
        title={isFiltered ? "Tidak ada percakapan" : "Belum ada percakapan"}
        description={isFiltered ? `Tidak ada percakapan di "${filter?.label}".` : emptyText}
      />
    );
  };

  const renderSections = () => {
    if (search) {
      return (
        <>
          {visible.length > 0 && !isCompact && heading("Percakapan")}
          {visible.length > 0 && renderRows(visible, "Percakapan yang cocok")}
          {messageResults.length > 0 && !isSelecting && (
            <>
              {heading("Pesan")}
              <MessageResults
                results={messageResults}
                query={search}
                onSelect={(result) => handleSelect(result.conversationId, result.id)}
                onKeyDown={handleRowKeyDown}
              />
            </>
          )}
          {isSearching && <UISkeletonLayout variant="list" count={2} label="Mencari pesan" className="px-3" />}
          {visible.length === 0 && messageResults.length === 0 && !isSearching && renderEmpty()}
        </>
      );
    }
    if (visible.length === 0) return renderEmpty();
    if (pinned.length === 0 || isCompact) return renderRows(visible, "Percakapan");
    return (
      <>
        {heading("Disematkan")}
        {renderRows(pinned, "Percakapan yang disematkan")}
        {others.length > 0 && heading("Lainnya")}
        {others.length > 0 && renderRows(others, "Percakapan lainnya")}
      </>
    );
  };

  const renderBody = () => {
    if (isLoading) {
      return <UISkeletonLayout variant="list" count={6} label="Memuat percakapan" className="overflow-hidden px-3" />;
    }
    // Data lama tetap berguna saat pembaruan gagal
    if (error && conversations.length === 0) {
      return <UIErrorState title="Chat gagal dimuat" error={error} onRetry={onRetry} retryLabel="Coba lagi" />;
    }
    return (
      <>
        {archived.length > 0 && !isInArchive && !search && !isSelecting && !isCompact && (
          <button
            type="button"
            onClick={() => openArchive(true)}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-gray-50 dark:hover:bg-white/5"
          >
            <span className="flex w-10 justify-center text-gray-600 dark:text-gray-400">
              <Archive className={ICON} aria-hidden="true" />
            </span>
            <span className="flex-1">Diarsipkan</span>
            {archivedUnread > 0 ? (
              <BaseCountBadge count={archivedUnread} tone="muted" label={`${archivedUnread} percakapan belum dibaca`} />
            ) : (
              <span className="text-xs tabular-nums text-gray-600 dark:text-gray-400">{archived.length}</span>
            )}
          </button>
        )}
        {renderSections()}
        {onLoadMore && (
          <LoadMore
            onLoadMore={onLoadMore}
            isLoading={isLoadingMore}
            // Hasil saringan yang pendek akan membuat semua halaman termuat sekaligus
            isAuto={!search && !isInArchive && (!filter || filter === filters[0])}
            loadedCount={conversations.length}
            isCompact={isCompact}
          />
        )}
      </>
    );
  };

  const renderHeader = () => {
    if (isCompact) {
      return (
        onCreate && (
          <div className="flex justify-center py-3">
            <BaseIconButton ariaLabel="Percakapan baru" size="sm" variant="ghost" icon={<SquarePen />} onClick={onCreate} />
          </div>
        )
      );
    }
    if (isSelecting) {
      const isAllSelected = visible.length > 0 && selected.length === visible.length;
      return (
        <SelectionBar
          count={selected.length}
          isAllSelected={isAllSelected}
          onToggleAll={() => setSelectedIds(isAllSelected ? [] : visible.map((item) => item.id))}
          actions={getActions(selected)}
          onClose={stopSelecting}
        />
      );
    }
    return (
      <div className="flex flex-col gap-3 px-3 py-3">
        <div className="flex items-center gap-1">
          {isInArchive && (
            <BaseIconButton
              ariaLabel="Kembali ke semua chat"
              size="sm"
              variant="ghost"
              icon={<ArrowLeft />}
              onClick={() => openArchive(false)}
            />
          )}
          <h3 className="min-w-0 flex-1 truncate px-1 text-lg font-semibold">{isInArchive ? "Diarsipkan" : title}</h3>
          {headerActions}
          {onCreate && !isInArchive && (
            <BaseIconButton ariaLabel="Percakapan baru" size="sm" variant="ghost" icon={<SquarePen />} onClick={onCreate} />
          )}
          <UIDropdownMenu
            width="60"
            items={listMenuItems}
            trigger={<BaseIconButton ariaLabel="Pengaturan daftar" size="sm" variant="ghost" icon={<MoreVertical />} />}
          />
        </div>
        <UISearchField
          // Kosongkan isinya saat masuk dan keluar arsip
          key={isInArchive ? "archive" : "main"}
          defaultValue={query}
          placeholder={onSearch ? "Cari chat atau pesan" : "Cari chat"}
          debounceMs={200}
          onSearch={(value) => {
            setQuery(value);
            onSearch?.(value.trim());
          }}
        />
        {!isInArchive && filters.length > 1 && (
          <UIFilterChips
            label="Saring percakapan"
            value={filterValue}
            onChange={(value) => {
              setFilterValue(value);
              setKeptId(null);
            }}
            options={filters.map(({ value, label, match, hasCount }) => ({
              value,
              label,
              count: hasCount ? conversations.filter((item) => !item.isArchived && match(item)).length : undefined,
            }))}
          />
        )}
      </div>
    );
  };

  return (
    <section
      aria-label={title}
      className={`flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-dark-surface ${className}`}
    >
      {renderHeader()}
      <span role="status" className="sr-only">
        {search && !isSearching && `${visible.length} percakapan dan ${messageResults.length} pesan ditemukan`}
      </span>
      <div data-chat-list aria-busy={isLoading} className="min-h-0 flex-1 overflow-y-auto border-t border-gray-200 p-2 dark:border-white/10">
        {renderBody()}
      </div>

      <AppDialog
        open={deletingIds.length > 0}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingIds([]);
        }}
        variant="danger"
        title={deletingIds.length > 1 ? `Hapus ${deletingIds.length} percakapan?` : "Hapus percakapan?"}
        description="Semua pesan di dalamnya ikut terhapus dari daftarmu dan tidak bisa dikembalikan."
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

export default AppChatList;
