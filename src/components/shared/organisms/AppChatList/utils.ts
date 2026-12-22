import type { ChatConversation, ChatPreview } from "@/components/shared/molecules/UIChatListItem";
import { isUnread } from "@/components/shared/molecules/UIChatListItem/utils";
import type { ChatMessage } from "@/components/shared/organisms/AppChatRoom";

import type { ChatListFilter, ChatListSort } from "./types";

export const DEFAULT_FILTERS: ChatListFilter[] = [
  { value: "all", label: "Semua", match: () => true },
  { value: "unread", label: "Belum dibaca", match: isUnread, hasCount: true },
  { value: "group", label: "Grup", match: (conversation) => !!conversation.isGroup },
];

const getTime = ({ lastMessage }: ChatConversation) => (lastMessage ? new Date(lastMessage.sentAt).getTime() || 0 : 0);

const COMPARE: Record<ChatListSort, (a: ChatConversation, b: ChatConversation) => number> = {
  newest: (a, b) => getTime(b) - getTime(a),
  unread: (a, b) => Number(isUnread(b)) - Number(isUnread(a)) || getTime(b) - getTime(a),
  name: (a, b) => a.name.localeCompare(b.name, "id"),
};

/** Yang disematkan selalu di atas, apa pun urutannya. */
export const sortConversations = (conversations: ChatConversation[], sort: ChatListSort) =>
  [...conversations].sort((a, b) => Number(!!b.isPinned) - Number(!!a.isPinned) || COMPARE[sort](a, b));

/** Cocokkan nama, isi pesan terakhir, dan label. */
export const matchesQuery = ({ name, lastMessage, labels = [] }: ChatConversation, query: string) => {
  const search = query.trim().toLowerCase();
  const text = lastMessage?.isDeleted ? undefined : lastMessage?.text;
  return [name, text, ...labels.map((label) => label.name)].some((value) => value?.toLowerCase().includes(search));
};

/** Ubah pesan `AppChatRoom` menjadi `lastMessage`. */
export const toChatPreview = (message: ChatMessage, currentUserId: string): ChatPreview => {
  const attachment = message.attachments?.[0];
  return {
    sentAt: message.sentAt,
    text: message.text || (attachment?.type === "file" ? attachment.name : undefined),
    authorName: message.author?.name.split(" ")[0],
    isMine: message.author?.id === currentUserId,
    status: message.status,
    attachmentType: attachment?.type,
    isDeleted: message.isDeleted,
  };
};
