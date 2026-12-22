import type { ChatStatus } from "@/components/shared/atoms/BaseChatStatus";
import type { ChatAttachment } from "@/components/shared/molecules/UIChatAttachment";

/** Pesan terakhir di sebuah percakapan. */
export interface ChatPreview {
  sentAt: Date | string | number;
  text?: string;
  /** Tampil sebelum isi pesan di grup, mis. `"Tika: Siap"`. */
  authorName?: string;
  /** Dikirim oleh pengguna yang login. */
  isMine?: boolean;
  /** Hanya tampil jika `isMine`. */
  status?: ChatStatus;
  /** Jenis lampiran pertama. Namanya tampil jika `text` kosong. */
  attachmentType?: ChatAttachment["type"];
  isDeleted?: boolean;
}

export interface ChatLabel {
  name: string;
  /** Warna CSS, mis. `"#16a34a"`. */
  color: string;
}

export interface ChatConversation {
  id: string;
  name: string;
  /** URL foto. Jika kosong, inisial nama ditampilkan. */
  avatar?: string;
  presence?: "online" | "offline" | "away";
  isGroup?: boolean;
  lastMessage?: ChatPreview;
  unreadCount?: number;
  /** Ditandai belum dibaca oleh pengguna, tanpa pesan baru. */
  isMarkedUnread?: boolean;
  /** Pengguna disebut di pesan yang belum dibaca. */
  hasMention?: boolean;
  isPinned?: boolean;
  isMuted?: boolean;
  isArchived?: boolean;
  /** Teks yang belum dikirim. */
  draft?: string;
  /** Nama orang yang sedang mengetik. */
  typingNames?: string[];
  labels?: ChatLabel[];
}
