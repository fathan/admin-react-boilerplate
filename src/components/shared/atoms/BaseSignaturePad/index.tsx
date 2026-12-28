import { useEffect, useRef, useState } from "react";
import { SignaturePad, useSignaturePad } from "@ark-ui/react/signature-pad";
import { Button, Field } from "@chakra-ui/react";
import { Eraser, Undo2 } from "lucide-react";

export interface BaseSignaturePadProps {
  /** Dipanggil setiap goresan selesai, diurungkan, atau dihapus. `null` berarti kosong. */
  onChange?: (dataUrl: string | null) => void;
  label?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  /** Format gambar. PNG dan SVG berlatar transparan. Default: `"image/png"`. */
  imageType?: "image/png" | "image/svg+xml";
  /** Warna tinta dalam format CSS, bukan CSS variable. Default: `"#111827"`. */
  penColor?: string;
  /** Tebal goresan. Default: `3`. */
  penSize?: number;
  /** Tinggi area tanda tangan (px). Default: `180`. */
  height?: number;
  /** Teks di area kosong. */
  placeholder?: string;
  className?: string;
}

/**
 * Atom tanda tangan dengan mouse, jari, atau stylus. Hasilnya gambar dalam bentuk data URL.
 * Area gambar selalu putih supaya tinta terlihat di mode gelap.
 */
const BaseSignaturePad = ({
  onChange,
  label = "Tanda tangan",
  helperText,
  error,
  required = false,
  disabled = false,
  imageType = "image/png",
  penColor = "#111827",
  penSize = 3,
  height = 180,
  placeholder = "Tanda tangan di sini",
  className,
}: BaseSignaturePadProps) => {
  const [paths, setPaths] = useState<string[]>([]);

  const pad = useSignaturePad({
    paths,
    disabled,
    required,
    drawing: { fill: penColor, size: penSize, simulatePressure: true },
    translations: { control: label },
    // `onDraw` juga terpanggil di setiap gerakan. Simpan hanya saat jumlah goresan berubah.
    onDraw: (details) =>
      setPaths((current) => (current.length === details.paths.length ? current : details.paths)),
  });

  const latest = useRef({ onChange, getDataUrl: pad.getDataUrl });
  latest.current = { onChange, getDataUrl: pad.getDataUrl };

  const reportedPaths = useRef(paths);
  useEffect(() => {
    if (reportedPaths.current === paths) return;
    reportedPaths.current = paths;

    if (paths.length === 0) {
      latest.current.onChange?.(null);
      return;
    }

    void latest.current.getDataUrl(imageType).then((dataUrl) => {
      // Abaikan hasil lama jika goresan sudah berubah lagi
      if (reportedPaths.current === paths) latest.current.onChange?.(dataUrl);
    });
  }, [paths, imageType]);

  const isEmpty = paths.length === 0;

  return (
    <Field.Root invalid={!!error} required={required} disabled={disabled} width="full" className={className}>
      <SignaturePad.RootProvider value={pad} className="flex w-full flex-col gap-2">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <span className="text-sm font-medium">
            {label}
            {required && (
              <span aria-hidden="true" className="text-red-500">
                {" "}
                *
              </span>
            )}
          </span>
          <div className="flex gap-1">
            <Button
              size="xs"
              variant="ghost"
              disabled={disabled || isEmpty}
              onClick={() => setPaths((current) => current.slice(0, -1))}
            >
              <Undo2 className="h-4 w-4" />
              Urungkan
            </Button>
            <Button size="xs" variant="ghost" disabled={disabled || isEmpty} onClick={() => setPaths([])}>
              <Eraser className="h-4 w-4" />
              Hapus
            </Button>
          </div>
        </div>

        <SignaturePad.Control
          style={{ height }}
          className={`w-full overflow-hidden rounded-md border bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500 ${
            error ? "border-red-500" : "border-gray-300"
          } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-crosshair"}`}
        >
          {isEmpty && !pad.drawing && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-gray-500">
              {placeholder}
            </span>
          )}
          <SignaturePad.Segment />
          <SignaturePad.Guide className="pointer-events-none absolute inset-x-6 bottom-8 border-0 border-b border-dashed border-gray-300" />
        </SignaturePad.Control>
      </SignaturePad.RootProvider>

      {error ? (
        <Field.ErrorText>{error}</Field.ErrorText>
      ) : (
        helperText && <Field.HelperText>{helperText}</Field.HelperText>
      )}
    </Field.Root>
  );
};

export default BaseSignaturePad;
