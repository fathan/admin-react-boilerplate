import { useEffect, useState } from "react";
import { ImageCropper, useImageCropper } from "@ark-ui/react/image-cropper";
import { FlipHorizontal2, RotateCcw, RotateCw, Undo2 } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseSlider from "@/components/shared/atoms/BaseSlider";

export interface UIImageCropperProps {
  /** File yang baru dipilih, atau URL gambar. Server gambar harus mengizinkan CORS. */
  src: string | Blob;
  /** Dipanggil dengan gambar hasil potong. Boleh async: tombol menampilkan loading sampai selesai. */
  onCrop: (image: Blob) => void | Promise<void>;
  /** Jika diisi, tombol batal tampil. */
  onCancel?: () => void;
  /** Rasio lebar / tinggi, mis. `16 / 9`. Kosongkan untuk ukuran bebas. */
  aspectRatio?: number;
  /** `circle` hanya mengubah bentuk panduan. Gambar yang dihasilkan tetap persegi. Default: `"rectangle"`. */
  shape?: "rectangle" | "circle";
  /** Pembesaran maksimum. Default: `4`. */
  maxZoom?: number;
  /** Default: `"image/jpeg"`. Pakai PNG atau WebP jika gambar punya bagian transparan. */
  outputType?: "image/jpeg" | "image/png" | "image/webp";
  /** Kualitas JPEG/WebP dari 0 sampai 1. Default: `0.9`. */
  quality?: number;
  /** Ukuran hasil terbesar (px). Gambar diperkecil jika melebihinya. */
  maxOutputSize?: { width: number; height: number };
  cropText?: string;
  cancelText?: string;
  className?: string;
}

const CORNERS = ["nw", "ne", "sw", "se"] as const;

const TRANSLATIONS = {
  rootLabel: "Pemotong gambar",
  rootRoleDescription: "pemotong gambar",
  previewLoading: "Memuat gambar",
  previewDescription: () => "Pratinjau gambar yang akan dipotong",
  selectionLabel: () => "Area potong",
  selectionRoleDescription: "area potong",
  selectionInstructions:
    "Tombol panah menggeser area, Alt dan tombol panah mengubah ukurannya, plus dan minus mengubah pembesaran",
};

type CropperProps = Omit<UIImageCropperProps, "src"> & { url: string };

const Cropper = ({
  url,
  onCrop,
  onCancel,
  aspectRatio,
  shape = "rectangle",
  maxZoom = 4,
  outputType = "image/jpeg",
  quality = 0.9,
  maxOutputSize,
  cropText = "Potong gambar",
  cancelText = "Batal",
  className = "",
}: CropperProps) => {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [isCropping, setIsCropping] = useState(false);
  const [errorText, setErrorText] = useState("");

  const cropper = useImageCropper({
    aspectRatio: shape === "circle" ? 1 : aspectRatio,
    cropShape: shape,
    maxZoom,
    translations: TRANSLATIONS,
  });

  const handleCrop = async () => {
    setIsCropping(true);
    setErrorText("");
    try {
      const image = await cropper.getCroppedImage({ type: outputType, quality, maxSize: maxOutputSize });
      if (!(image instanceof Blob)) throw new Error("Empty crop result");
      await onCrop(image);
    } catch {
      setErrorText("Gambar gagal diproses. Coba lagi atau pilih gambar lain.");
    } finally {
      setIsCropping(false);
    }
  };

  if (status === "failed") {
    return (
      <div className={`flex flex-col items-start gap-3 ${className}`}>
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          Gambar tidak bisa dibuka. Pilih file gambar lain.
        </p>
        {onCancel && (
          <BaseButton size="sm" variant="outline" onClick={onCancel}>
            {cancelText}
          </BaseButton>
        )}
      </div>
    );
  }

  const isDisabled = status !== "ready" || isCropping;

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <ImageCropper.RootProvider value={cropper} className="flex justify-center rounded-lg bg-gray-900">
        <ImageCropper.Viewport className="w-fit">
          <ImageCropper.Image
            src={url}
            crossOrigin="anonymous"
            className="block max-h-[400px] max-w-full"
            onLoad={() => setStatus("ready")}
            onError={() => setStatus("failed")}
          />
          <ImageCropper.Selection
            className={`cursor-move outline outline-2 outline-white focus-visible:outline-primary-400 ${
              shape === "circle" ? "rounded-full" : ""
            }`}
            // Bayangan besar menggelapkan bagian di luar area potong
            style={{ boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.55)" }}
          >
            {CORNERS.map((position) => (
              <ImageCropper.Handle key={position} position={position} className="flex h-6 w-6 items-center justify-center">
                <span className="h-3 w-3 rounded-full border border-solid border-gray-500 bg-white" />
              </ImageCropper.Handle>
            ))}
          </ImageCropper.Selection>
        </ImageCropper.Viewport>
      </ImageCropper.RootProvider>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="min-w-40 flex-1">
          <BaseSlider
            label="Pembesaran"
            min={1}
            max={maxZoom}
            step={0.1}
            value={cropper.zoom}
            disabled={isDisabled}
            onChange={(next) => cropper.setZoom(Array.isArray(next) ? next[0] : next)}
          />
        </div>
        <div className="flex gap-1">
          <BaseIconButton
            ariaLabel="Putar ke kiri"
            title="Putar ke kiri"
            icon={<RotateCcw className="h-4 w-4" />}
            size="sm"
            variant="outline"
            disabled={isDisabled}
            onClick={() => cropper.rotateBy(-90)}
          />
          <BaseIconButton
            ariaLabel="Putar ke kanan"
            title="Putar ke kanan"
            icon={<RotateCw className="h-4 w-4" />}
            size="sm"
            variant="outline"
            disabled={isDisabled}
            onClick={() => cropper.rotateBy(90)}
          />
          <BaseIconButton
            ariaLabel="Balik horizontal"
            title="Balik horizontal"
            icon={<FlipHorizontal2 className="h-4 w-4" />}
            size="sm"
            variant="outline"
            disabled={isDisabled}
            onClick={() => cropper.flipHorizontally()}
          />
          <BaseIconButton
            ariaLabel="Kembalikan ke awal"
            title="Kembalikan ke awal"
            icon={<Undo2 className="h-4 w-4" />}
            size="sm"
            variant="outline"
            disabled={isDisabled}
            onClick={() => cropper.reset()}
          />
        </div>
      </div>

      {errorText && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {errorText}
        </p>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <BaseButton variant="ghost" disabled={isCropping} onClick={onCancel}>
            {cancelText}
          </BaseButton>
        )}
        <BaseButton colorPalette="primary" disabled={status !== "ready"} isLoading={isCropping} onClick={handleCrop}>
          {cropText}
        </BaseButton>
      </div>
    </div>
  );
};

/**
 * Molecule: potong, perbesar, putar, dan balik gambar sebelum diunggah.
 * Letakkan di dalam `AppModal` untuk alur ganti foto profil.
 */
const UIImageCropper = ({ src, ...props }: UIImageCropperProps) => {
  const [url, setUrl] = useState(typeof src === "string" ? src : "");

  useEffect(() => {
    if (typeof src === "string") {
      setUrl(src);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(src);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [src]);

  if (!url) return null;

  // `key` mengembalikan zoom, rotasi, dan area potong saat gambar diganti
  return <Cropper key={url} url={url} {...props} />;
};

export default UIImageCropper;
