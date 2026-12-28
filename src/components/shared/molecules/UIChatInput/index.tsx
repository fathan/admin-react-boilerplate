import { useId, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent, type KeyboardEvent } from "react";
import { Paperclip, SendHorizontal, Smile, X } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import { formatFileSize } from "@/components/shared/atoms/BaseNumberFormat/utils";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import UIEmojiPicker from "@/components/shared/molecules/UIEmojiPicker";

import { FilePreview } from "./FilePreview";

export interface UIChatInputProps {
  /** Teksnya sudah di-trim. Jika promise gagal, isi kolom tetap ada dan pesan error tampil. */
  onSubmit: (text: string, files: File[]) => void | Promise<void>;
  defaultValue?: string;
  /** Default: `"Tulis pesan"`. */
  label?: string;
  /** Keterangan di atas kolom, mis. pesan yang sedang dibalas atau diedit. */
  context?: { title: string; text: string };
  /** Tombol batal pada `context`. Escape juga memanggilnya. */
  onCancel?: () => void;
  /** Izinkan lampiran lewat tombol, tempel, atau seret. Default: `false`. */
  hasAttachments?: boolean;
  /** Jenis file, format atribut `accept`. */
  accept?: string;
  /** Batas ukuran satu file dalam byte. Default: 10 MB. */
  maxFileSize?: number;
  /** Default: `10`. */
  maxFiles?: number;
  /** Default: `4000`. */
  maxLength?: number;
  /** Dipanggil saat isi berubah, untuk mengabarkan "sedang mengetik". Batasi frekuensinya sebelum dikirim ke server. */
  onTyping?: () => void;
  isDisabled?: boolean;
  autoFocus?: boolean;
}

const isAccepted = (file: File, accept?: string) =>
  !accept ||
  accept.split(",").some((entry) => {
    const rule = entry.trim().toLowerCase();
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    return rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule;
  });

/** Molecule: kolom tulis pesan. Enter mengirim, Shift + Enter menambah baris. */
const UIChatInput = ({
  onSubmit,
  defaultValue = "",
  label = "Tulis pesan",
  context,
  onCancel,
  hasAttachments = false,
  accept,
  maxFileSize = 10 * 1024 * 1024,
  maxFiles = 10,
  maxLength = 4000,
  onTyping,
  isDisabled = false,
  autoFocus = false,
}: UIChatInputProps) => {
  const id = useId();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(defaultValue);
  const [files, setFiles] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorText, setErrorText] = useState("");

  const trimmed = text.trim();
  const canSubmit = (trimmed.length > 0 || files.length > 0) && !isSending && !isDisabled;

  const addFiles = (added: File[]) => {
    const wrongType = added.find((file) => !isAccepted(file, accept));
    const tooLarge = added.find((file) => file.size > maxFileSize);
    const valid = added.filter((file) => isAccepted(file, accept) && file.size <= maxFileSize);

    if (wrongType) setErrorText(`Jenis file ${wrongType.name} tidak didukung.`);
    else if (tooLarge) setErrorText(`${tooLarge.name} lebih besar dari ${formatFileSize(maxFileSize)}.`);
    else if (files.length + valid.length > maxFiles) setErrorText(`Paling banyak ${maxFiles} file.`);
    else setErrorText("");

    setFiles([...files, ...valid].slice(0, maxFiles));
  };

  const submit = async () => {
    if (!canSubmit) return;
    setIsSending(true);
    setErrorText("");
    try {
      await onSubmit(trimmed, files);
      setText("");
      setFiles([]);
      textRef.current?.focus();
    } catch {
      setErrorText("Pesan gagal dikirim. Coba lagi.");
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && onCancel) {
      event.stopPropagation();
      onCancel();
      return;
    }
    // isComposing: Enter untuk memilih huruf di keyboard Jepang, Mandarin, dan sejenisnya.
    // Di layar sentuh tidak ada Shift + Enter, jadi Enter menambah baris.
    const isPlainEnter = event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
    if (isPlainEnter && !window.matchMedia("(pointer: coarse)").matches) {
      event.preventDefault();
      void submit();
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    const pasted = Array.from(event.clipboardData.files);
    if (!hasAttachments || pasted.length === 0) return;
    event.preventDefault();
    addFiles(pasted);
  };

  const insertEmoji = (emoji: string) => {
    const input = textRef.current;
    const start = input?.selectionStart ?? text.length;
    const end = input?.selectionEnd ?? text.length;
    setText((text.slice(0, start) + emoji + text.slice(end)).slice(0, maxLength));
    // Setelah nilai baru dirender dan popover tertutup
    setTimeout(() => {
      input?.focus();
      input?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

  const canDrop = hasAttachments && !isDisabled && !isSending;

  return (
    <form
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        event.stopPropagation();
        void submit();
      }}
      onDragOver={(event: DragEvent) => {
        if (!canDrop || !event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event: DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
      }}
      onDrop={(event: DragEvent) => {
        if (!canDrop) return;
        event.preventDefault();
        setIsDragging(false);
        addFiles(Array.from(event.dataTransfer.files));
      }}
      className={`flex flex-col gap-2 rounded-lg ${isDragging ? "outline-dashed outline-2 outline-offset-4 outline-digital-blue-500" : ""}`}
    >
      {context && (
        <div className="flex items-start justify-between gap-3 rounded-lg bg-gray-100 px-3 py-2 text-xs dark:bg-white/10">
          <div className="min-w-0">
            <p className="font-semibold">{context.title}</p>
            <p className="truncate text-gray-600 dark:text-gray-300">{context.text}</p>
          </div>
          {onCancel && (
            <button type="button" aria-label="Batal" onClick={onCancel} className="cursor-pointer rounded p-0.5">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {files.length > 0 && (
        <ul aria-label="File yang akan dikirim" className="flex flex-wrap gap-2">
          {files.map((file, index) => (
            <FilePreview
              key={`${index}-${file.name}-${file.lastModified}`}
              file={file}
              onRemove={() => setFiles(files.filter((_, fileIndex) => fileIndex !== index))}
            />
          ))}
        </ul>
      )}

      {errorText && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {errorText}
        </p>
      )}

      <div className="flex items-end gap-1">
        {hasAttachments && (
          <>
            <input
              ref={fileRef}
              type="file"
              multiple
              hidden
              accept={accept}
              aria-label="Pilih file"
              onChange={(event) => {
                addFiles(Array.from(event.target.files ?? []));
                // Supaya file yang sama bisa dipilih lagi
                event.target.value = "";
              }}
            />
            <BaseIconButton
              ariaLabel="Lampirkan file"
              variant="ghost"
              icon={<Paperclip />}
              isDisabled={isDisabled || isSending}
              onClick={() => fileRef.current?.click()}
            />
          </>
        )}
        <UIEmojiPicker
          onSelect={insertEmoji}
          placement="top-start"
          trigger={
            <BaseIconButton
              ariaLabel="Sisipkan emoji"
              variant="ghost"
              icon={<Smile />}
              isDisabled={isDisabled || isSending}
            />
          }
        />
        <BaseTextArea
          ref={textRef}
          id={id}
          name="message"
          aria-label={label}
          placeholder={label}
          rows={1}
          autoresize
          minH="10"
          maxH="40"
          maxLength={maxLength}
          value={text}
          readOnly={isSending}
          disabled={isDisabled}
          autoFocus={autoFocus}
          onChange={(event) => {
            setText(event.target.value);
            onTyping?.();
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
        />
        <BaseIconButton
          type="submit"
          ariaLabel="Kirim"
          colorPalette="primary"
          icon={<SendHorizontal />}
          loading={isSending}
          isDisabled={!canSubmit}
        />
      </div>
    </form>
  );
};

export default UIChatInput;
