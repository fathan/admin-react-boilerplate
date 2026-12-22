import type { RelativeTimeInput } from "@/components/shared/atoms/BaseRelativeTime/utils";

export interface CommentAuthor {
  id: string;
  name: string;
  /** URL foto. Jika kosong, inisial nama ditampilkan. */
  avatar?: string;
}

export interface CommentData {
  id: string;
  author: CommentAuthor;
  /** Teks biasa. Baris baru dipertahankan, HTML tidak dijalankan. */
  content: string;
  createdAt: RelativeTimeInput;
  isEdited?: boolean;
  /** Balasan, satu tingkat. */
  replies?: CommentData[];
}
