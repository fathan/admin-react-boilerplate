import type { ReactNode } from "react";
import { format, isValid } from "date-fns";
import {
  AlertCircle,
  Ban,
  Check,
  CheckCheck,
  Clock,
  Forward,
  MoreHorizontal,
  Pin,
  Reply,
  SmilePlus,
  Star,
  type LucideIcon,
} from "lucide-react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseLoadingDots from "@/components/shared/atoms/BaseLoadingDots";
import UIChatAttachment, { type ChatAttachment } from "@/components/shared/molecules/UIChatAttachment";
import UIDropdownMenu, { type UIDropdownMenuItem } from "@/components/shared/molecules/UIDropdownMenu";
import UIEmojiPicker from "@/components/shared/molecules/UIEmojiPicker";
import { QUICK_EMOJIS } from "@/components/shared/molecules/UIEmojiPicker/emojis";

import { ChatText } from "./ChatText";
import { CollapsibleText } from "./CollapsibleText";

export type ChatBubbleStatus = "sending" | "sent" | "delivered" | "read" | "failed";

export interface ChatBubbleReaction {
  emoji: string;
  count: number;
  /** Pengguna yang login ikut memberi reaksi ini. */
  isMine?: boolean;
}

export interface UIChatBubbleProps {
  /** Isi pesan. Pada teks biasa, link dikenali otomatis dan baris baru dipertahankan. */
  children?: ReactNode;
  /** `incoming` di kiri, `outgoing` di kanan. Default: `"incoming"`. */
  direction?: "incoming" | "outgoing";
  /** Pengirim. Nama, avatar, dan `badge` (mis. "Admin") hanya tampil di pesan masuk. */
  author?: { name: string; avatar?: string; badge?: string };
  /** Waktu kirim: `Date`, string ISO, atau timestamp. Tampil sebagai jam, mis. `09:41`. */
  sentAt?: Date | string | number;
  /** Status pesan keluar. */
  status?: ChatBubbleStatus;
  /** Tombol "Kirim ulang" saat `status="failed"`. */
  onRetry?: () => void;
  /** Lanjutan dari pesan sebelumnya oleh pengirim yang sama: nama dan avatar disembunyikan. */
  isGrouped?: boolean;
  /** Pesan yang sedang dibalas. `onClick` biasanya melompat ke pesan aslinya. */
  replyTo?: { name: string; text: string; onClick?: () => void };
  /** Gambar, video, file, pesan suara, atau pratinjau link. */
  attachments?: ChatAttachment[];
  onOpenImage?: (index: number) => void;
  /** Isi lain di atas teks, selebar gelembung. */
  media?: ReactNode;
  /** Nama yang ditebalkan saat ditulis dengan `@`. */
  mentions?: string[];
  /** Kata yang ditandai di dalam teks, mis. hasil pencarian. */
  highlight?: string;
  /** Potong teks setelah sekian baris, dengan tombol "Selengkapnya". */
  maxLines?: number;
  isEdited?: boolean;
  isForwarded?: boolean;
  isPinned?: boolean;
  isStarred?: boolean;
  /** Pesan sudah dihapus: isi, lampiran, reaksi, dan aksinya disembunyikan. */
  isDeleted?: boolean;
  /** Beri garis tepi sementara, mis. setelah melompat ke pesan ini. */
  isHighlighted?: boolean;
  /** Pengirim sedang mengetik. Menggantikan isi pesan. */
  isTyping?: boolean;
  reactions?: ChatBubbleReaction[];
  /** Menampilkan tombol tambah reaksi. Tanpa ini, reaksi tampil tetapi tidak bisa diklik. */
  onReact?: (emoji: string) => void;
  /** Menampilkan tombol balas. */
  onReply?: () => void;
  /** Isi menu titik tiga, mis. salin, edit, dan hapus. */
  menuItems?: UIDropdownMenuItem[];
  /** Orang yang sudah membaca, tampil sebagai avatar kecil. Untuk percakapan grup. */
  readBy?: { name: string; avatar?: string }[];
  /** Tombol tambahan di samping gelembung, tampil saat di-hover atau di-focus. */
  actions?: ReactNode;
  className?: string;
}

const STATUS: Record<ChatBubbleStatus, { icon: LucideIcon; label: string; className: string }> = {
  sending: { icon: Clock, label: "Mengirim", className: "" },
  sent: { icon: Check, label: "Terkirim", className: "" },
  delivered: { icon: CheckCheck, label: "Diterima", className: "" },
  read: { icon: CheckCheck, label: "Dibaca", className: "text-digital-blue-600 dark:text-digital-blue-300" },
  failed: { icon: AlertCircle, label: "Gagal dikirim", className: "text-red-600 dark:text-red-400" },
};

const ACTION_CLASS =
  "flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10";
const MAX_READERS = 5;

// Satu sampai tiga emoji tanpa teks lain
const EMOJI_ONLY =
  /^(?:\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*\s*){1,3}$/u;

const REACTION_CLASS = "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs";

/** Molecule: satu pesan di percakapan. Susun beberapa di dalam `<ul>` atau `role="log"`. */
const UIChatBubble = ({
  children,
  direction = "incoming",
  author,
  sentAt,
  status,
  onRetry,
  isGrouped = false,
  replyTo,
  attachments = [],
  onOpenImage,
  media,
  mentions,
  highlight,
  maxLines,
  isEdited = false,
  isForwarded = false,
  isPinned = false,
  isStarred = false,
  isDeleted = false,
  isHighlighted = false,
  isTyping = false,
  reactions = [],
  onReact,
  onReply,
  menuItems = [],
  readBy = [],
  actions,
  className = "",
}: UIChatBubbleProps) => {
  const isOutgoing = direction === "outgoing";
  const date = sentAt === undefined ? null : new Date(sentAt);
  const time = date && isValid(date) ? date : null;
  const statusInfo = isOutgoing && status && !isDeleted ? STATUS[status] : null;
  const sender = isOutgoing ? "kamu" : author?.name;

  const hasMedia = !!media || attachments.length > 0;
  const isEmojiOnly = typeof children === "string" && EMOJI_ONLY.test(children) && !replyTo && !hasMedia && !isForwarded;
  const isInteractive = !isDeleted && !isTyping;
  const hasMenu = menuItems.some((item) => !item.hidden);
  const hasActions = isInteractive && (!!onReact || !!onReply || hasMenu || !!actions);

  // Sudut lancip di sisi pengirim, hanya di pesan pertama dari satu kelompok.
  const corner = isGrouped ? "" : isOutgoing ? "rounded-tr-md" : "rounded-tl-md";
  const getSurface = () => {
    if (isDeleted) return "border border-dashed border-gray-300 text-gray-600 dark:border-white/20 dark:text-gray-400";
    if (isEmojiOnly) return "";
    return isOutgoing
      ? "bg-digital-blue-600 text-white"
      : "bg-gray-100 text-gray-900 dark:bg-white/10 dark:text-gray-100";
  };

  const quoteClass = `mb-2 block w-full rounded-lg px-3 py-1.5 text-left text-xs ${
    isOutgoing ? "bg-white/15" : "bg-black/5 dark:bg-white/10"
  }`;

  const renderQuote = () => {
    if (!replyTo) return null;
    const quote = (
      <>
        <span className="block font-semibold">{replyTo.name}</span>
        <span className="line-clamp-2">{replyTo.text}</span>
      </>
    );
    return replyTo.onClick ? (
      <button type="button" onClick={replyTo.onClick} className={`${quoteClass} cursor-pointer`}>
        <span className="sr-only">Lihat pesan yang dibalas: </span>
        {quote}
      </button>
    ) : (
      <blockquote className={quoteClass}>{quote}</blockquote>
    );
  };

  const renderContent = () => {
    if (isTyping) {
      return (
        <div role="status" className="flex h-10 items-center px-4 text-gray-500 dark:text-gray-400">
          <BaseLoadingDots />
          <span className="sr-only">{author ? `${author.name} sedang mengetik` : "Sedang mengetik"}</span>
        </div>
      );
    }
    if (isDeleted) {
      return (
        <p className="flex items-center gap-2 px-4 py-2.5 text-sm italic">
          <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
          Pesan ini telah dihapus
        </p>
      );
    }
    if (isEmojiOnly) return <p className="text-5xl leading-tight">{children}</p>;

    return (
      <>
        {isForwarded && (
          <p className="flex items-center gap-1 px-4 pt-2 text-xs italic opacity-80">
            <Forward className="h-3.5 w-3.5" aria-hidden="true" />
            Diteruskan
          </p>
        )}
        {media}
        {attachments.length > 0 && <UIChatAttachment attachments={attachments} onOpenImage={onOpenImage} />}
        {(replyTo || children) && (
          <div className="px-4 py-2.5 text-sm leading-relaxed">
            {renderQuote()}
            <CollapsibleText maxLines={maxLines}>
              {typeof children === "string" ? (
                <ChatText text={children} mentions={mentions} highlight={highlight} />
              ) : (
                children
              )}
            </CollapsibleText>
          </div>
        )}
      </>
    );
  };

  return (
    <article
      data-direction={direction}
      aria-label={sender ? `Pesan dari ${sender}` : "Pesan"}
      className={`group/bubble flex gap-3 ${isOutgoing ? "flex-row-reverse" : ""} ${className}`}
    >
      {!isOutgoing && author && (
        <div aria-hidden="true" className="w-8 shrink-0">
          {!isGrouped && <BaseAvatar name={author.name} src={author.avatar} size="sm" />}
        </div>
      )}

      <div className={`flex min-w-0 max-w-[min(80%,32rem)] [@media(hover:none)]:max-w-[min(95%,32rem)] flex-col gap-1 ${isOutgoing ? "items-end" : "items-start"}`}>
        {!isOutgoing && author && !isGrouped && (
          <span className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            {author.name}
            {author.badge && (
              <span className="rounded bg-digital-blue-50 px-1.5 py-0.5 text-xs text-digital-blue-700 dark:bg-digital-blue-500/20 dark:text-digital-blue-200">
                {author.badge}
              </span>
            )}
          </span>
        )}

        <div className={`flex max-w-full items-center gap-2 ${isOutgoing ? "flex-row-reverse" : ""}`}>
          <div
            className={`min-w-0 overflow-hidden rounded-2xl transition-shadow duration-300 ${corner} ${getSurface()} ${
              isHighlighted ? "ring-2 ring-yellow-400 ring-offset-2 ring-offset-white dark:ring-offset-[#12110e]" : ""
            }`}
          >
            {renderContent()}
          </div>

          {hasActions && (
            <div className="flex shrink-0 items-center opacity-0 transition-opacity focus-within:opacity-100 group-hover/bubble:opacity-100 [&:has([data-state=open])]:opacity-100 [@media(hover:none)]:opacity-100">
              {onReact && (
                <UIEmojiPicker
                  emojis={QUICK_EMOJIS}
                  columns={QUICK_EMOJIS.length}
                  onSelect={onReact}
                  trigger={
                    <button type="button" aria-label="Beri reaksi" className={`${ACTION_CLASS} ${hasMenu ? "[@media(hover:none)]:hidden" : ""}`}>
                      <SmilePlus className="h-4 w-4" />
                    </button>
                  }
                />
              )}
              {onReply && (
                <button type="button" aria-label="Balas" onClick={onReply} className={ACTION_CLASS}>
                  <Reply className="h-4 w-4" />
                </button>
              )}
              {hasMenu && (
                <UIDropdownMenu
                  width="52"
                  // Di layar sentuh tempatnya sempit, jadi reaksi dipilih dari sini
                  quickItems={
                    onReact &&
                    QUICK_EMOJIS.map((emoji) => ({
                      value: `react-${emoji}`,
                      ariaLabel: `Reaksi ${emoji}`,
                      content: emoji,
                      onSelect: () => onReact(emoji),
                    }))
                  }
                  items={menuItems}
                  trigger={
                    <button type="button" aria-label="Aksi pesan" className={ACTION_CLASS}>
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  }
                />
              )}
              {actions}
            </div>
          )}
        </div>

        {isInteractive && reactions.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {reactions.map(({ emoji, count, isMine = false }) => {
              const tone = isMine
                ? "border-digital-blue-500 bg-digital-blue-50 text-digital-blue-700 dark:bg-digital-blue-500/20 dark:text-digital-blue-200"
                : "border-gray-200 text-gray-600 dark:border-white/15 dark:text-gray-300";
              const label = `Reaksi ${emoji}, ${count}`;

              return onReact ? (
                <button
                  key={emoji}
                  type="button"
                  aria-pressed={isMine}
                  aria-label={label}
                  onClick={() => onReact(emoji)}
                  className={`${REACTION_CLASS} ${tone} cursor-pointer hover:border-digital-blue-500`}
                >
                  {emoji} <span className="tabular-nums">{count}</span>
                </button>
              ) : (
                <span key={emoji} role="img" aria-label={label} className={`${REACTION_CLASS} ${tone}`}>
                  {emoji} <span className="tabular-nums">{count}</span>
                </span>
              );
            })}
          </div>
        )}

        {!isTyping && (time || statusInfo || isEdited || isPinned || isStarred) && (
          <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
            {isPinned && !isDeleted && (
              <span>
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">Disematkan</span>
              </span>
            )}
            {isStarred && !isDeleted && (
              <span>
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500" aria-hidden="true" />
                <span className="sr-only">Berbintang</span>
              </span>
            )}
            {isEdited && !isDeleted && <span>Diedit</span>}
            {time && <time dateTime={time.toISOString()}>{format(time, "HH:mm")}</time>}
            {statusInfo && (
              <span className={`inline-flex items-center gap-1 ${statusInfo.className}`}>
                <statusInfo.icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className={status === "failed" ? "" : "sr-only"}>{statusInfo.label}</span>
              </span>
            )}
            {status === "failed" && isOutgoing && onRetry && (
              <button type="button" onClick={onRetry} className="cursor-pointer font-medium underline">
                Kirim ulang
              </button>
            )}
          </div>
        )}

        {isInteractive && readBy.length > 0 && (
          <div
            role="img"
            aria-label={`Dibaca oleh ${readBy.map((reader) => reader.name).join(", ")}`}
            title={readBy.map((reader) => reader.name).join(", ")}
            className="flex items-center gap-0.5 text-xs text-gray-600 dark:text-gray-400"
          >
            {readBy.slice(0, MAX_READERS).map((reader) => (
              <BaseAvatar key={reader.name} name={reader.name} src={reader.avatar} size={18} className="text-[8px]" />
            ))}
            {readBy.length > MAX_READERS && <span className="ml-1">+{readBy.length - MAX_READERS}</span>}
          </div>
        )}
      </div>
    </article>
  );
};

export default UIChatBubble;
