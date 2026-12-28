import { useId, useState, type FormEvent, type KeyboardEvent } from "react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";

export interface UICommentFormProps {
  /** Dipanggil dengan teks yang sudah di-trim. Jika promise gagal, teks tetap ada dan pesan error tampil. */
  onSubmit: (content: string) => void | Promise<void>;
  /** Jika diisi, tombol batal tampil dan Escape ikut membatalkan. */
  onCancel?: () => void;
  defaultValue?: string;
  /** Nama kolom untuk pembaca layar, sekaligus placeholder. */
  label?: string;
  submitText?: string;
  /** Default: `1000`. */
  maxLength?: number;
  autoFocus?: boolean;
}

/** Molecule: kolom tulis komentar. Ctrl + Enter juga mengirim. */
const UICommentForm = ({
  onSubmit,
  onCancel,
  defaultValue = "",
  label = "Tulis komentar",
  submitText = "Kirim",
  maxLength = 1000,
  autoFocus = false,
}: UICommentFormProps) => {
  const id = useId();
  const [content, setContent] = useState(defaultValue);
  const [isSending, setIsSending] = useState(false);
  const [errorText, setErrorText] = useState("");

  const trimmed = content.trim();
  const canSubmit = trimmed.length > 0 && trimmed !== defaultValue.trim() && !isSending;

  const submit = async () => {
    if (!canSubmit) return;
    setIsSending(true);
    setErrorText("");
    try {
      await onSubmit(trimmed);
      setContent("");
    } catch {
      setErrorText("Komentar gagal dikirim. Coba lagi.");
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // Jangan ikut mengirim form lain di luar komponen ini
    event.stopPropagation();
    void submit();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void submit();
    }
    if (event.key === "Escape" && onCancel) {
      event.stopPropagation();
      onCancel();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <BaseTextArea
        id={id}
        name="comment"
        aria-label={label}
        aria-invalid={!!errorText || undefined}
        placeholder={label}
        rows={3}
        maxLength={maxLength}
        value={content}
        readOnly={isSending}
        autoFocus={autoFocus}
        onChange={(event) => setContent(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {errorText && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {errorText}
        </p>
      )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <BaseButton size="sm" variant="ghost" disabled={isSending} onClick={onCancel}>
            Batal
          </BaseButton>
        )}
        <BaseButton
          type="submit"
          size="sm"
          colorPalette="primary"
          disabled={!canSubmit}
          isLoading={isSending}
        >
          {submitText}
        </BaseButton>
      </div>
    </form>
  );
};

export default UICommentForm;
