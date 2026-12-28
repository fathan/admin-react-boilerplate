import type { ChatAttachment, ChatImage } from "@/components/shared/molecules/UIChatAttachment";
import type { ChatMessage } from "@/components/shared/organisms/AppChatRoom";

type ChatFile = Extract<ChatAttachment, { type: "file" }>;

export interface SharedItems {
  images: ChatImage[];
  files: ChatFile[];
  links: { url: string; title: string }[];
}

// Tanda baca di akhir kalimat bukan bagian dari alamat
const URL_PATTERN = /https?:\/\/[^\s<>"]*[^\s<>".,!?;:)]/g;

/** Kumpulkan foto, file, dan tautan yang pernah dikirim, dari yang terbaru. Pesan yang dihapus tidak ikut. */
export const getSharedItems = (messages: ChatMessage[]): SharedItems => {
  const items: SharedItems = { images: [], files: [], links: [] };
  const addLink = (url: string, title: string) => {
    if (!items.links.some((link) => link.url === url)) items.links.push({ url, title });
  };

  [...messages].reverse().forEach(({ attachments = [], text = "", isDeleted }) => {
    if (isDeleted) return;
    attachments.forEach((item) => {
      if (item.type === "image") items.images.push(item);
      if (item.type === "file") items.files.push(item);
      if (item.type === "link") addLink(item.url, item.title);
    });
    text.match(URL_PATTERN)?.forEach((url) => addLink(url, url.replace(/^https?:\/\/(www\.)?/, "")));
  });

  return items;
};
