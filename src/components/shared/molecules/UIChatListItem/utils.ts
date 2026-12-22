import { differenceInCalendarDays, format, isValid } from "date-fns";
import { id as localeId } from "date-fns/locale/id";

import type { ChatConversation, ChatPreview } from "./types";

/** Jam untuk hari ini, lalu "Kemarin", nama hari, dan tanggal untuk yang lebih lama. */
export const formatListTime = (value: ChatPreview["sentAt"], now = new Date()) => {
  const date = new Date(value);
  if (!isValid(date)) return "";
  const days = differenceInCalendarDays(now, date);
  // Jam server bisa sedikit lebih cepat
  if (days <= 0) return format(date, "HH:mm");
  if (days === 1) return "Kemarin";
  if (days < 7) return format(date, "EEEE", { locale: localeId });
  return format(date, "dd/MM/yy");
};

export const isUnread = ({ unreadCount = 0, isMarkedUnread = false }: ChatConversation) =>
  unreadCount > 0 || isMarkedUnread;

export const getUnreadLabel = ({ unreadCount = 0 }: ChatConversation) =>
  unreadCount > 0 ? `${unreadCount} pesan belum dibaca` : "Ditandai belum dibaca";

export const getTypingText = ({ typingNames = [], isGroup }: ChatConversation) => {
  if (!isGroup) return "Sedang mengetik";
  return typingNames.length > 2
    ? `${typingNames.length} orang sedang mengetik`
    : `${typingNames.join(" dan ")} sedang mengetik`;
};

const SNIPPET_LEAD = 20;

/** Potong awal teks panjang, supaya kata yang dicari terlihat di satu baris. */
export const getSnippet = (text: string, query = "") => {
  const index = text.toLowerCase().indexOf(query.trim().toLowerCase());
  return index > SNIPPET_LEAD ? `…${text.slice(index - SNIPPET_LEAD)}` : text;
};
