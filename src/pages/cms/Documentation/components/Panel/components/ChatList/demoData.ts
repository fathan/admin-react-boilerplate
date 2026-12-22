import type { ChatConversation } from "@/components/shared/organisms/AppChatList";
import type { ChatMessage, ChatUser } from "@/components/shared/organisms/AppChatRoom";

import { createRoomMessages, DIMAS, RANI, TIKA } from "../ChatBubble/demoData";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const ago = (ms: number) => new Date(Date.now() - ms);

export const LABELS = {
  client: { name: "Klien", color: "#16a34a" },
  urgent: { name: "Mendesak", color: "#dc2626" },
};

const person = (id: string, name: string): ChatUser => ({ id, name });
const SARI = person("sari", "Sari Wulandari");
const BAYU = person("bayu", "Bayu Nugroho");
const LINA = person("lina", "Lina Hartono");
const AGUS = person("agus", "Agus Setiawan");
const MAYA = person("maya", "Maya Lestari");
const EKO = person("eko", "Eko Saputra");

/** Percakapan demo. `lastMessage` dihitung dari `messages`. */
export interface DemoChat {
  info: Omit<ChatConversation, "lastMessage" | "typingNames">;
  members: ChatUser[];
  messages: ChatMessage[];
}

export const createChats = (): DemoChat[] => [
  {
    info: { id: "panitia", name: "Panitia Acara", isGroup: true, isPinned: true, unreadCount: 2, hasMention: true },
    members: [TIKA, DIMAS],
    messages: createRoomMessages(),
  },
  {
    info: { id: "sari", name: SARI.name, presence: "online", isPinned: true, labels: [LABELS.client] },
    members: [SARI],
    messages: [
      { id: "s1", author: SARI, text: "Revisi kontraknya sudah aku terima.", sentAt: ago(3 * HOUR) },
      { id: "s2", author: RANI, text: "Siap, kalau ada yang kurang kabari ya.", sentAt: ago(2 * HOUR), status: "read" },
    ],
  },
  {
    info: { id: "bayu", name: BAYU.name, presence: "online", unreadCount: 3, labels: [LABELS.client, LABELS.urgent] },
    members: [BAYU],
    messages: [
      { id: "b1", author: BAYU, text: "Halo, invoice nomor 0231 belum masuk ya?", sentAt: ago(26 * MINUTE) },
      { id: "b2", author: BAYU, text: "Soalnya hari ini batas akhirnya.", sentAt: ago(25 * MINUTE) },
      { id: "b3", author: BAYU, text: "Tolong dicek dulu.", sentAt: ago(24 * MINUTE) },
    ],
  },
  {
    info: { id: "lina", name: LINA.name, presence: "away", draft: "Besok aku bawa sampelnya, sekalian" },
    members: [LINA],
    messages: [{ id: "l1", author: LINA, text: "Jadi ketemu besok?", sentAt: ago(5 * HOUR) }],
  },
  {
    info: { id: "kantor", name: "Info Kantor", isGroup: true, isMuted: true, unreadCount: 128 },
    members: [AGUS, MAYA],
    messages: [
      {
        id: "k1",
        author: AGUS,
        attachments: [{ type: "file", name: "jadwal-libur.pdf", size: 320_000 }],
        sentAt: ago(DAY + HOUR),
      },
    ],
  },
  {
    info: { id: "agus", name: AGUS.name, presence: "offline" },
    members: [AGUS],
    messages: [
      { id: "a1", author: AGUS, text: "Kunci gudang ada di siapa?", sentAt: ago(3 * DAY) },
      { id: "a2", author: RANI, text: "Di pos satpam, Pak.", sentAt: ago(3 * DAY - HOUR), status: "delivered" },
    ],
  },
  {
    info: { id: "maya", name: MAYA.name, presence: "offline" },
    members: [MAYA],
    messages: [{ id: "y1", author: MAYA, text: "Salah kirim", isDeleted: true, sentAt: ago(9 * DAY) }],
  },
  {
    info: { id: "vendor", name: "Vendor Katering", isGroup: true, isArchived: true },
    members: [EKO],
    messages: [{ id: "v1", author: EKO, text: "Terima kasih atas kerja samanya!", sentAt: ago(40 * DAY) }],
  },
];

/** Halaman berikutnya, tampil saat daftar digulir sampai bawah. */
export const createMoreChats = (): DemoChat[] =>
  ["Rudi Hermawan", "Nina Anggraini", "Fajar Maulana", "Putri Amelia", "Hendra Wijaya", "Wulan Sari"].map(
    (name, index) => {
      const user = person(`lama-${index}`, name);
      return {
        info: { id: user.id, name },
        members: [user],
        messages: [{ id: `${user.id}-1`, author: user, text: "Oke, terima kasih.", sentAt: ago((12 + index * 5) * DAY) }],
      };
    }
  );

export const SAMPLE: ChatConversation = {
  id: "sample",
  name: TIKA.name,
  presence: "online",
  lastMessage: { sentAt: ago(10 * MINUTE), text: "Laporannya sudah aku kirim ya" },
};
