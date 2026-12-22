import type { ChatAttachment } from "@/components/shared/molecules/UIChatAttachment";
import type { ChatBubbleReaction, ChatBubbleStatus } from "@/components/shared/molecules/UIChatBubble";

export interface ChatUser {
  id: string;
  name: string;
  /** URL foto. Jika kosong, inisial nama ditampilkan. */
  avatar?: string;
  /** Keterangan di samping nama, mis. `"Admin"`. */
  badge?: string;
}

export interface ChatMessage {
  id: string;
  /** Kosong untuk kejadian, mis. "Rani bergabung". */
  author?: ChatUser;
  /** Teks biasa. HTML tidak dijalankan. */
  text?: string;
  sentAt: Date | string | number;
  attachments?: ChatAttachment[];
  replyToId?: string;
  status?: ChatBubbleStatus;
  reactions?: ChatBubbleReaction[];
  readBy?: ChatUser[];
  isEdited?: boolean;
  isDeleted?: boolean;
  isForwarded?: boolean;
  isPinned?: boolean;
  isStarred?: boolean;
}

export interface ChatDraft {
  text: string;
  files: File[];
  replyToId?: string;
}
