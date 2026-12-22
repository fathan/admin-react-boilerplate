import { Ban, FileText, Image, Link, Mic, Video, type LucideIcon } from "lucide-react";

import BaseChatStatus from "@/components/shared/atoms/BaseChatStatus";
import BaseHighlightText from "@/components/shared/atoms/BaseHighlightText";
import BaseLoadingDots from "@/components/shared/atoms/BaseLoadingDots";
import type { ChatAttachment } from "@/components/shared/molecules/UIChatAttachment";

import type { ChatConversation } from "./types";
import { getSnippet, getTypingText } from "./utils";

const ATTACHMENT: Record<ChatAttachment["type"], { icon: LucideIcon; label: string }> = {
  image: { icon: Image, label: "Gambar" },
  video: { icon: Video, label: "Video" },
  file: { icon: FileText, label: "File" },
  audio: { icon: Mic, label: "Pesan suara" },
  link: { icon: Link, label: "Link" },
};

type ChatPreviewTextProps = {
  conversation: ChatConversation;
  isActive: boolean;
  highlight?: string;
};

/** Baris kedua. Urutan pentingnya: sedang mengetik, draf, lalu pesan terakhir. */
export const ChatPreviewText = ({ conversation, isActive, highlight }: ChatPreviewTextProps) => {
  const { typingNames = [], draft, lastMessage, isGroup } = conversation;

  if (typingNames.length > 0) {
    return (
      <span className="flex min-w-0 items-center gap-1.5 text-digital-blue-600 dark:text-digital-blue-300">
        <span className="truncate">{getTypingText(conversation)}</span>
        <BaseLoadingDots size="sm" className="shrink-0" />
      </span>
    );
  }

  // Draf percakapan yang terbuka sudah terlihat di kolom tulisnya
  if (draft?.trim() && !isActive) {
    return (
      <span className="block truncate">
        <span className="font-medium text-red-600 dark:text-red-400">Draf: </span>
        {draft}
      </span>
    );
  }

  if (!lastMessage) return <span className="block truncate italic">Belum ada pesan</span>;

  const { text, authorName, isMine, status, attachmentType, isDeleted } = lastMessage;
  const attachment = attachmentType && !isDeleted ? ATTACHMENT[attachmentType] : null;
  const Icon = isDeleted ? Ban : attachment?.icon;
  const author = isMine ? "Kamu" : authorName;

  return (
    <span className="flex min-w-0 items-center gap-1">
      {isMine && status && !isDeleted && <BaseChatStatus status={status} className="shrink-0" />}
      {isGroup && author && <span className="max-w-[45%] shrink-0 truncate">{author}:</span>}
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span className={`truncate ${isDeleted ? "italic" : ""}`}>
        {isDeleted ? "Pesan ini telah dihapus" : <BaseHighlightText text={getSnippet(text || attachment?.label || "", highlight)} highlight={highlight} />}
      </span>
    </span>
  );
};
