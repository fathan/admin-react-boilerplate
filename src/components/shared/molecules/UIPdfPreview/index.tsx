import { ReactNode, useEffect, useState } from "react";
import { Download, FileText, FileWarning } from "lucide-react";

import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import UIErrorState from "@/components/shared/molecules/UIErrorState";

export interface UIPdfPreviewProps {
  /** URL PDF, atau `File` / `Blob`, misalnya file yang baru dipilih atau respons API. */
  src?: string | Blob | null;
  /** Nama dokumen untuk screen reader. */
  title?: string;
  /** Nama file saat diunduh dari tampilan pengganti. Default: diambil dari `src`. */
  fileName?: string;
  /** Halaman yang pertama dibuka. */
  page?: number;
  /** `false` menyembunyikan toolbar viewer. Hanya berlaku di Chrome dan Edge. */
  showToolbar?: boolean;
  /** Tinggi area preview. Default: `"70vh"`. */
  height?: number | string;
  isLoading?: boolean;
  /** Error dari query yang mengambil PDF. */
  error?: unknown;
  onRetry?: () => void;
  className?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const SAFE_PROTOCOLS = ["http:", "https:", "blob:"];

/** Tolak `javascript:` dan sejenisnya, karena URL ini dibuka di dalam halaman. */
const isSafeUrl = (url: string) => {
  try {
    return SAFE_PROTOCOLS.includes(new URL(url, window.location.href).protocol);
  } catch {
    return false;
  }
};

const getFileName = (src: string | Blob) => {
  if (src instanceof File) return src.name;
  if (src instanceof Blob) return "dokumen.pdf";
  return decodeURIComponent(src.split(/[?#]/)[0]!.split("/").pop()!) || "dokumen.pdf";
};

/** Parameter pada hash dibaca oleh viewer PDF browser, contoh: #page=2&toolbar=0 */
const withViewerOptions = (url: string, page?: number, showToolbar?: boolean) => {
  const options = [page && `page=${page}`, !showToolbar && "toolbar=0&navpanes=0"].filter(Boolean);
  return options.length ? `${url.split("#")[0]}#${options.join("&")}` : url;
};

/** URL untuk `src`. File dan Blob mendapat URL sementara yang dilepas saat tidak dipakai. */
const usePdfUrl = (src: UIPdfPreviewProps["src"]) => {
  const [objectUrl, setObjectUrl] = useState<string>();

  useEffect(() => {
    if (!(src instanceof Blob)) return;

    // Tipe dipaksa PDF, supaya file HTML yang menyamar tidak dijalankan sebagai halaman.
    const url = URL.createObjectURL(new Blob([src], { type: "application/pdf" }));
    setObjectUrl(url);

    return () => {
      URL.revokeObjectURL(url);
      setObjectUrl(undefined);
    };
  }, [src]);

  return src instanceof Blob ? objectUrl : src;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Molecule: preview PDF memakai viewer bawaan browser. Di Chrome dan Edge tampil
 * sebagai viewer abu-abu dengan zoom, pencarian, cetak, dan unduh. Browser tanpa
 * viewer PDF (mis. Chrome Android) mendapat tombol unduh.
 */
const UIPdfPreview = ({
  src,
  title = "Pratinjau PDF",
  fileName,
  page,
  showToolbar = true,
  height = "70vh",
  isLoading = false,
  error,
  onRetry,
  className = "",
}: UIPdfPreviewProps) => {
  const url = usePdfUrl(src);

  const renderContent = (): ReactNode => {
    if (isLoading) return <BaseLoaderSpiner centered label="Memuat PDF..." />;
    if (error) return <UIErrorState title="PDF gagal dimuat" error={error} onRetry={onRetry} retryLabel="Coba lagi" />;
    if (!src) return <BaseEmptyData icon={FileText} title="Belum ada PDF" description="Pilih dokumen untuk melihat isinya." />;
    if (!url) return null; // URL sementara untuk File/Blob sedang dibuat

    if (!isSafeUrl(url)) {
      return <BaseEmptyData icon={FileWarning} title="Alamat PDF tidak valid" description="Periksa kembali alamat dokumennya." />;
    }

    if (navigator.pdfViewerEnabled === false) {
      return (
        <BaseEmptyData
          icon={FileText}
          title="Browser ini tidak bisa menampilkan PDF"
          description="Unduh dokumen untuk membukanya di aplikasi lain."
          action={
            <a
              href={url}
              download={fileName ?? getFileName(src)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700"
            >
              <Download className="h-4 w-4" />
              Unduh PDF
            </a>
          }
        />
      );
    }

    const viewerUrl = withViewerOptions(url, page, showToolbar);
    // `key`: viewer hanya membaca opsinya saat dimuat, jadi iframe dibuat ulang jika berubah.
    return <iframe key={viewerUrl} src={viewerUrl} title={title} className="block h-full w-full border-0 bg-[#525659]" />;
  };

  return (
    <div
      style={{ height }}
      className={`flex w-full flex-col justify-center overflow-hidden rounded-lg border border-gray-200 dark:border-white/10 ${className}`}
    >
      {renderContent()}
    </div>
  );
};

export default UIPdfPreview;
