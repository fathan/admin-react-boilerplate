import { differenceInMinutes, format, isSameDay, isToday, isYesterday } from "date-fns";
import { id as localeId } from "date-fns/locale/id";

import type { ChatMessage } from "./types";

const GROUP_MINUTES = 5;

export const formatDayLabel = (value: ChatMessage["sentAt"]) => {
  const date = new Date(value);
  if (isToday(date)) return "Hari ini";
  if (isYesterday(date)) return "Kemarin";
  return format(date, "EEEE, d MMMM yyyy", { locale: localeId });
};

export const isNewDay = (message: ChatMessage, previous?: ChatMessage) =>
  !previous || !isSameDay(new Date(message.sentAt), new Date(previous.sentAt));

/** Lanjutan dari pesan sebelumnya: pengirim sama dan jaraknya kurang dari lima menit. */
export const isContinuation = (message: ChatMessage, previous?: ChatMessage) =>
  !!message.author &&
  message.author.id === previous?.author?.id &&
  !isNewDay(message, previous) &&
  differenceInMinutes(new Date(message.sentAt), new Date(previous.sentAt)) < GROUP_MINUTES;

const ATTACHMENT_LABEL = { image: "Gambar", video: "Video", file: "File", audio: "Pesan suara", link: "Link" };

/** Ringkasan satu baris untuk kutipan dan pesan tersemat. */
export const getSummary = (message?: ChatMessage) => {
  if (!message) return "Pesan tidak tersedia";
  if (message.isDeleted) return "Pesan ini telah dihapus";
  if (message.text) return message.text;
  const attachment = message.attachments?.[0];
  if (!attachment) return "";
  return attachment.type === "file" ? attachment.name : ATTACHMENT_LABEL[attachment.type];
};
