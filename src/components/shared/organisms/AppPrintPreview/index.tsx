import type { ReactNode } from "react";
import { Printer } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import UIPaper from "@/components/shared/molecules/UIPaper";
import { usePrint } from "@/hooks/shared/usePrint";
import type { PrintOptions } from "@/utils/print.utils";

export interface AppPrintPreviewProps extends PrintOptions {
  /** Isi dokumennya. */
  children: ReactNode;
  /** Judul dokumen, sekaligus nama file PDF-nya. */
  title: string;
  /** Isi tambahan di samping tombol cetak, mis. tombol kirim email. */
  actions?: ReactNode;
  /** Default: `"Cetak / Simpan PDF"`. */
  printLabel?: string;
  className?: string;
}

/** Organism: pratinjau dokumen di atas kertas, dengan tombol cetak. Yang tampil sama dengan yang dicetak. */
const AppPrintPreview = ({
  children,
  title,
  actions,
  printLabel = "Cetak / Simpan PDF",
  className = "",
  size,
  orientation,
  margin,
  hasPageNumbers,
}: AppPrintPreviewProps) => {
  const { ref, print, isPrinting } = usePrint<HTMLDivElement>({ title, size, orientation, margin, hasPageNumbers });

  return (
    <section
      aria-label={`Pratinjau ${title}`}
      className={`overflow-hidden rounded-xl border border-gray-200 dark:border-white/10 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-dark-surface">
        <p className="min-w-0 truncate font-semibold">{title}</p>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <BaseButton size="sm" colorPalette="primary" leftIcon={<Printer />} isLoading={isPrinting} onClick={() => void print()}>
            {printLabel}
          </BaseButton>
        </div>
      </div>
      <div className="bg-gray-100 p-3 dark:bg-dark-page sm:p-6">
        <UIPaper ref={ref} size={size} orientation={orientation} margin={margin}>
          {children}
        </UIPaper>
      </div>
    </section>
  );
};

export default AppPrintPreview;
