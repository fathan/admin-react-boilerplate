import { useRef, type Ref } from "react";
import { mergeRefs } from "@chakra-ui/react";
import { useMutation } from "@tanstack/react-query";
import { Trash, Upload } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { useFieldControlId } from "@/hooks/shared/useFieldControlId";
import { uploadService } from "@/services/upload.service";
import { getErrorMessage } from "@/utils/error.utils";
import CrudLink from "../CrudLink";
import { UPLOAD_KEY } from "./useIsUploading";

const MEGABYTE = 1024 * 1024;

interface CrudUploadInputProps {
  name: string;
  /** Nama field, untuk nama tombol hapus. */
  label: string;
  /** Alamat file yang tersimpan. `""` berarti kosong. */
  value: string;
  onChange: (url: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  /** Hanya terima gambar, dan tampilkan pratinjaunya. Default: `false`. */
  isImage?: boolean;
  /** Jenis file yang diterima, mis. `".pdf,.docx"`. Default: semua, atau semua gambar jika `isImage`. */
  accept?: string;
  /** Ukuran maksimal dalam MB. Default: `5`. */
  maxSize?: number;
}

/** File langsung diunggah saat dipilih, dan yang masuk ke form adalah alamatnya. Letakkan di dalam `UIFormField`. */
const CrudUploadInput = ({
  name,
  label,
  value,
  onChange,
  inputRef,
  isImage = false,
  accept = isImage ? "image/*" : undefined,
  maxSize = 5,
}: CrudUploadInputProps) => {
  const id = useFieldControlId(name);
  const ref = useRef<HTMLInputElement>(null);
  const { mutate, isPending, error } = useMutation({
    mutationKey: UPLOAD_KEY,
    mutationFn: (file: File) => {
      if (isImage && !file.type.startsWith("image/")) throw new Error("Choose an image file");
      if (file.size > maxSize * MEGABYTE) throw new Error(`File must be ${maxSize} MB or smaller`);
      return uploadService.upload(file);
    },
    onSuccess: onChange,
  });

  return (
    <div className="flex w-full flex-col items-start gap-3">
      {value &&
        (isImage ? (
          <img
            src={value}
            alt={label}
            className="h-32 max-w-full rounded-lg border border-gray-200 object-contain dark:border-white/10"
          />
        ) : (
          <CrudLink url={value} />
        ))}

      <input
        ref={mergeRefs(ref, inputRef)}
        id={id}
        name={name}
        type="file"
        accept={accept}
        disabled={isPending}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Dikosongkan supaya file yang sama bisa dipilih lagi setelah gagal
          event.target.value = "";
          if (file) mutate(file);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <BaseButton
          size="sm"
          variant="outline"
          leftIcon={<Upload />}
          isLoading={isPending}
          loadingText="Uploading..."
          onClick={() => ref.current?.click()}
        >
          {value ? "Replace" : isImage ? "Choose image" : "Choose file"}
        </BaseButton>
        {value && !isPending && (
          <BaseButton
            size="sm"
            variant="ghost"
            leftIcon={<Trash />}
            aria-label={`Remove ${label.toLowerCase()}`}
            onClick={() => onChange("")}
          >
            Remove
          </BaseButton>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {getErrorMessage(error)}
        </p>
      )}
    </div>
  );
};

export default CrudUploadInput;
