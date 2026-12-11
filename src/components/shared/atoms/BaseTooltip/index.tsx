import { ReactNode } from "react";
import { Tooltip } from "@/components/ui/tooltip";

export type BaseTooltipPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

export interface BaseTooltipProps {
  /** Teks/konten yang tampil di dalam tooltip. */
  content: ReactNode;
  /**
   * Trigger tooltip. Harus SATU elemen yang menerima `ref`
   * (mis. `<button>`, `<BaseIconButton>` yang sudah forwardRef, atau `<span>`).
   * Jangan langsung string/fragment.
   */
  children: ReactNode;
  /** Posisi tooltip relatif terhadap trigger. Default: `"top"`. */
  placement?: BaseTooltipPlacement;
  /** Tampilkan panah kecil di tooltip. Default: `false`. */
  showArrow?: boolean;
  /** Delay (ms) sebelum tooltip muncul. Default: `300`. */
  openDelay?: number;
  /** Delay (ms) sebelum tooltip hilang. Default: `100`. */
  closeDelay?: number;
  /** Nonaktifkan tooltip; children akan dirender apa adanya. Default: `false`. */
  disabled?: boolean;
  /** Render tooltip lewat Portal ke document.body. Default: `true`. */
  portalled?: boolean;
}

/**
 * Tooltip atom: menampilkan keterangan kecil saat trigger di-hover / di-focus.
 * Dibangun di atas `@/components/ui/tooltip` (Chakra UI v3).
 */
const BaseTooltip = ({
  content,
  children,
  placement = "top",
  showArrow = false,
  openDelay = 300,
  closeDelay = 100,
  disabled = false,
  portalled = true,
}: BaseTooltipProps) => {
  return (
    <Tooltip
      content={content}
      disabled={disabled}
      showArrow={showArrow}
      portalled={portalled}
      openDelay={openDelay}
      closeDelay={closeDelay}
      positioning={{ placement }}
    >
      {children}
    </Tooltip>
  );
};

export default BaseTooltip;
