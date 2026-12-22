import { useEffect, useState } from "react";
import { FileText, X } from "lucide-react";

import { formatFileSize } from "@/components/shared/atoms/BaseNumberFormat/utils";

/** File yang akan dikirim, dengan tombol untuk membatalkannya. */
export const FilePreview = ({ file, onRemove }: { file: File; onRemove: () => void }) => {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!file.type.startsWith("image/")) return;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return (
    <li className="flex max-w-56 items-center gap-2 rounded-lg border border-gray-200 p-1.5 text-xs dark:border-white/10">
      {url ? (
        <img src={url} alt="" className="h-9 w-9 shrink-0 rounded object-cover" />
      ) : (
        <FileText className="mx-1.5 h-6 w-6 shrink-0" aria-hidden="true" />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{file.name}</span>
        <span className="text-gray-600 dark:text-gray-400">{formatFileSize(file.size)}</span>
      </span>
      <button
        type="button"
        aria-label={`Hapus ${file.name}`}
        onClick={onRemove}
        className="cursor-pointer rounded p-1 hover:bg-gray-100 dark:hover:bg-white/10"
      >
        <X className="h-4 w-4" />
      </button>
    </li>
  );
};
