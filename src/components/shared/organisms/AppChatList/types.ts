import type { ChatConversation } from "@/components/shared/molecules/UIChatListItem";

export interface ChatListFilter {
  value: string;
  label: string;
  match: (conversation: ChatConversation) => boolean;
  /** Tampilkan jumlah percakapan yang cocok. */
  hasCount?: boolean;
}

export type ChatListSort = "newest" | "unread" | "name";

/** Satu pesan yang cocok dengan pencarian. */
export interface ChatMessageResult {
  id: string;
  conversationId: string;
  conversationName: string;
  authorName?: string;
  text: string;
  sentAt: Date | string | number;
}
