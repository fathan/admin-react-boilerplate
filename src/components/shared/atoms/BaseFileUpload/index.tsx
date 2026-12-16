import { useEffect, useState } from "react";
import { mergeRefs, useFieldContext } from "@chakra-ui/react";
import { FileText, Image as ImageIcon, Upload, X } from "lucide-react";
import { useDropzone, type Accept, type FileRejection } from "react-dropzone";
import { Control, useController } from "react-hook-form";

export interface BaseFileUploadProps {
  name: string;
  control: Control<any>;
  label?: string;
  helperText?: string;
  error?: string;
  isRequired?: boolean;
  /** `true`: nilai form berupa `File[]` dan file baru ditambahkan. `false`: satu `File`. */
  multiple?: boolean;
  /** Format yang diterima, contoh: "image/*,.pdf" */
  accept?: string;
  /** Tampilkan thumbnail untuk file gambar. Default: `false`. */
  showPreview?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Ubah format atribut `accept` ("image/*,.pdf") menjadi format react-dropzone. */
const toDropzoneAccept = (accept?: string): Accept | undefined => {
  const tokens = accept?.split(",").map((token) => token.trim()).filter(Boolean);
  if (!tokens?.length) return undefined;

  const extensions = tokens.filter((token) => token.startsWith("."));
  const result: Accept = {};

  tokens
    .filter((token) => !token.startsWith("."))
    .forEach((mime) => {
      result[mime] = [];
    });

  // react-dropzone mewajibkan key MIME, jadi ekstensi dititipkan ke MIME buatan.
  if (extensions.length) result["application/x-extension"] = extensions;

  return result;
};

/** Nilai form bisa berupa File, File[], kosong, atau hasil restore yang bukan File. */
const toFiles = (value: unknown): File[] =>
  (Array.isArray(value) ? value : [value]).filter((item): item is File => item instanceof File);

const isSameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getRejectionMessage = (rejections: FileRejection[]) => {
  if (rejections.some(({ errors }) => errors.some(({ code }) => code === "too-many-files"))) {
    return "Hanya bisa memilih satu file.";
  }
  const names = rejections.map(({ file }) => file.name).join(", ");
  return `Format tidak didukung: ${names}`;
};

// ─── Sub-components ───────────────────────────────────────────────────────────

interface FileItemProps {
  file: File;
  showPreview: boolean;
  onRemove: () => void;
}

const FileItem = ({ file, showPreview, onRemove }: FileItemProps) => {
  const [previewUrl, setPreviewUrl] = useState<string>();
  const isImage = file.type.startsWith("image/");
  const Icon = isImage ? ImageIcon : FileText;

  useEffect(() => {
    if (!showPreview || !isImage) return;

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
      setPreviewUrl(undefined);
    };
  }, [file, isImage, showPreview]);

  return (
    <li className="flex items-center gap-3 rounded-md border border-gray-200 dark:border-white/10 p-2">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-400">
        {previewUrl ? (
          <img src={previewUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <Icon className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm" title={file.name}>
          {file.name}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{formatSize(file.size)}</p>
      </div>

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Hapus ${file.name}`}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-gray-400 transition-colors duration-200 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
      >
        <X className="h-4 w-4" />
      </button>
    </li>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Atom upload file untuk react-hook-form: klik atau drag and drop, lalu daftar file
 * yang bisa dihapus satu per satu. Daftarnya dibaca dari nilai form, sehingga ikut
 * kosong saat form di-reset.
 */
export const BaseFileUpload = ({
  name,
  control,
  error,
  multiple = false,
  accept,
  showPreview = false,
}: BaseFileUploadProps) => {
  const { field, fieldState } = useController({ name, control });
  const fieldContext = useFieldContext();
  const [rejectionMessage, setRejectionMessage] = useState("");

  const files = toFiles(field.value);
  const isInvalid = !!error || fieldState.invalid;

  const handleDrop = (accepted: File[], rejections: FileRejection[]) => {
    setRejectionMessage(rejections.length ? getRejectionMessage(rejections) : "");
    if (!accepted.length) return;

    if (!multiple) {
      field.onChange(accepted[0]);
      return;
    }

    const added = accepted.filter((file) => !files.some((existing) => isSameFile(existing, file)));
    field.onChange([...files, ...added]);
  };

  const handleRemove = (target: File) => {
    setRejectionMessage("");
    field.onChange(multiple ? files.filter((file) => file !== target) : undefined);
  };

  const { getRootProps, getInputProps, rootRef, isDragActive, ...dropzone } = useDropzone({
    accept: toDropzoneAccept(accept),
    multiple,
    onDrop: handleDrop,
  });
  // react-dropzone mempertahankan `isDragReject` setelah drop, jadi dibatasi selama drag saja.
  const isDragReject = isDragActive && dropzone.isDragReject;

  const getZoneClass = () => {
    if (isDragReject) return "border-red-500 bg-red-50 dark:bg-red-500/10";
    if (isDragActive) return "border-digital-blue-500 bg-digital-blue-50 dark:bg-digital-blue-500/10";
    return `bg-gray-50 hover:border-digital-blue-400 dark:bg-white/5 dark:hover:border-digital-blue-400 ${
      isInvalid ? "border-red-500" : "border-gray-300 dark:border-white/20"
    }`;
  };

  const getPrompt = () => {
    if (isDragReject) return { title: "Tidak didukung", hint: "coba file lain" };
    if (isDragActive) return { title: "Lepaskan file", hint: "untuk ditambahkan" };
    if (!multiple && files.length) return { title: "Ganti file", hint: "atau seret ke sini" };
    return { title: multiple && files.length ? "Tambah file" : "Pilih file", hint: "atau seret ke sini" };
  };

  const prompt = getPrompt();

  return (
    <div className="w-full min-w-0">
      <div
        {...getRootProps({ role: "button", onBlur: field.onBlur })}
        ref={mergeRefs(rootRef, field.ref)}
        className={`flex cursor-pointer items-center gap-3 rounded-md border border-dashed px-3 py-3 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-digital-blue-500 ${getZoneClass()}`}
      >
        {/* `id` dari Field membuat klik pada label ikut membuka pemilih file */}
        <input {...getInputProps({ id: fieldContext?.ids.control, name })} />

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
            isDragReject
              ? "bg-red-100 text-red-500 dark:bg-red-500/20"
              : "bg-digital-blue-50 text-digital-blue-500 dark:bg-digital-blue-500/15 dark:text-digital-blue-300"
          }`}
        >
          <Upload className="h-4 w-4" />
        </div>

        <div className="min-w-0 text-left">
          <p className="text-sm font-medium">{prompt.title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{prompt.hint}</p>
        </div>
      </div>

      {rejectionMessage && (
        <p role="alert" className="mt-1.5 break-words text-xs text-red-500">
          {rejectionMessage}
        </p>
      )}

      {files.length > 0 && (
        <ul className="mt-2 space-y-2">
          {files.map((file) => (
            <FileItem
              key={`${file.name}-${file.size}-${file.lastModified}`}
              file={file}
              showPreview={showPreview}
              onRemove={() => handleRemove(file)}
            />
          ))}
        </ul>
      )}
    </div>
  );
};
