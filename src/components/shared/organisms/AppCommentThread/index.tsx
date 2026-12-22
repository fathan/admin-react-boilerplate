import { useState } from "react";

import UICommentForm from "@/components/shared/molecules/UICommentForm";
import AppDialog from "@/components/shared/organisms/AppDialog";

import { CommentItem } from "./CommentItem";
import type { CommentAuthor, CommentData } from "./types";

export type { CommentAuthor, CommentData } from "./types";

export interface AppCommentThreadProps {
  comments: CommentData[];
  /** Pengguna yang sedang login. Menentukan komentar mana yang bisa diedit dan dihapus. */
  currentUser?: CommentAuthor;
  /** Kirim komentar baru. `parentId` terisi jika berupa balasan. Kosongkan untuk mode baca saja. */
  onAdd?: (content: string, parentId?: string) => void | Promise<void>;
  onEdit?: (id: string, content: string) => void | Promise<void>;
  /** Dipanggil setelah pengguna mengonfirmasi. */
  onDelete?: (id: string) => void | Promise<void>;
  /** Default: hanya penulisnya sendiri. Izin tetap harus dicek di server. */
  canModify?: (comment: CommentData) => boolean;
  title?: string;
  emptyText?: string;
  className?: string;
}

const countComments = (comments: CommentData[]): number =>
  comments.reduce((total, { replies = [] }) => total + 1 + countComments(replies), 0);

/**
 * Organism: diskusi dengan balasan satu tingkat, edit, dan hapus.
 * Data dipegang pemakainya: perbarui `comments` setelah setiap callback selesai.
 */
const AppCommentThread = ({
  comments,
  currentUser,
  onAdd,
  onEdit,
  onDelete,
  canModify = (comment) => !!currentUser && comment.author.id === currentUser.id,
  title = "Komentar",
  emptyText = "Belum ada komentar",
  className = "",
}: AppCommentThreadProps) => {
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<CommentData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const askDelete = (comment: CommentData) => {
    setDeleteError("");
    setDeleting(comment);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await onDelete?.(deleting.id);
      setDeleting(null);
    } catch {
      setDeleteError("Komentar gagal dihapus. Coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  };

  const renderItem = (comment: CommentData, onReply?: () => void) => (
    <CommentItem
      comment={comment}
      canModify={canModify(comment)}
      onReply={onReply}
      onEdit={onEdit}
      onDelete={onDelete && askDelete}
    />
  );

  return (
    <section aria-label={title} className={`flex flex-col gap-5 ${className}`}>
      <h3 className="text-base font-semibold">
        {title} ({countComments(comments)})
      </h3>

      {onAdd && <UICommentForm onSubmit={(content) => onAdd(content)} />}

      {comments.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-5">
          {comments.map((comment) => (
            <li key={comment.id}>
              {renderItem(comment, onAdd && (() => setReplyingTo(comment.id)))}

              {!!comment.replies?.length && (
                <ul className="ml-4 mt-4 flex flex-col gap-4 border-0 border-l border-solid border-gray-200 pl-6 dark:border-white/10">
                  {comment.replies.map((reply) => (
                    <li key={reply.id}>{renderItem(reply)}</li>
                  ))}
                </ul>
              )}

              {onAdd && replyingTo === comment.id && (
                <div className="ml-11 mt-3">
                  <UICommentForm
                    autoFocus
                    label={`Balas ${comment.author.name}`}
                    submitText="Balas"
                    onCancel={() => setReplyingTo(null)}
                    onSubmit={async (content) => {
                      await onAdd(content, comment.id);
                      setReplyingTo(null);
                    }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <AppDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleting(null);
        }}
        variant="danger"
        title="Hapus komentar?"
        description={
          deleting?.replies?.length
            ? "Komentar ini beserta balasannya akan dihapus dan tidak bisa dikembalikan."
            : "Komentar yang dihapus tidak bisa dikembalikan."
        }
        confirmText="Hapus"
        cancelText="Batal"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
      >
        {deleteError && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {deleteError}
          </p>
        )}
      </AppDialog>
    </section>
  );
};

export default AppCommentThread;
