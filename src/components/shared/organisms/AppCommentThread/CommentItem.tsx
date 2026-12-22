import { useState } from "react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseRelativeTime from "@/components/shared/atoms/BaseRelativeTime";
import UICommentForm from "@/components/shared/molecules/UICommentForm";

import type { CommentData } from "./types";

type CommentItemProps = {
  comment: CommentData;
  canModify: boolean;
  /** Kosong jika komentar ini tidak bisa dibalas. */
  onReply?: () => void;
  onEdit?: (id: string, content: string) => void | Promise<void>;
  onDelete?: (comment: CommentData) => void;
};

const ACTION_CLASS =
  "cursor-pointer text-xs font-medium text-gray-600 hover:text-gray-900 hover:underline dark:text-gray-400 dark:hover:text-gray-100";

/** Satu komentar: penulis, waktu, isi, dan aksinya. */
export const CommentItem = ({ comment, canModify, onReply, onEdit, onDelete }: CommentItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const { id, author, content, createdAt, isEdited } = comment;

  return (
    <article aria-label={`Komentar ${author.name}`} className="flex gap-3">
      <BaseAvatar name={author.name} src={author.avatar} size="sm" className="shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-sm font-semibold">{author.name}</span>
          <BaseRelativeTime date={createdAt} textStyle="xs" color="fg.muted" />
          {isEdited && <span className="text-xs text-gray-500 dark:text-gray-400">(diedit)</span>}
        </div>

        {isEditing && onEdit ? (
          <div className="mt-2">
            <UICommentForm
              autoFocus
              label="Edit komentar"
              submitText="Simpan"
              defaultValue={content}
              onCancel={() => setIsEditing(false)}
              onSubmit={async (next) => {
                await onEdit(id, next);
                setIsEditing(false);
              }}
            />
          </div>
        ) : (
          <>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm">{content}</p>
            <div className="mt-1 flex gap-3">
              {onReply && (
                <button type="button" className={ACTION_CLASS} onClick={onReply}>
                  Balas
                </button>
              )}
              {canModify && onEdit && (
                <button type="button" className={ACTION_CLASS} onClick={() => setIsEditing(true)}>
                  Edit
                </button>
              )}
              {canModify && onDelete && (
                <button type="button" className={ACTION_CLASS} onClick={() => onDelete(comment)}>
                  Hapus
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </article>
  );
};
