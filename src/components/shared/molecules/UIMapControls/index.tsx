import { Minus, Plus, RotateCcw } from "lucide-react";

import BaseButtonGroup from "@/components/shared/atoms/BaseButtonGroup";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

export interface UIMapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  /** Kembali ke ukuran dan posisi awal. */
  onReset: () => void;
  canZoomIn: boolean;
  canZoomOut: boolean;
  canReset: boolean;
  className?: string;
}

const ICON = "h-4 w-4";

/** Molecule: tombol perbesar, perkecil, dan kembalikan posisi peta. */
const UIMapControls = ({
  onZoomIn,
  onZoomOut,
  onReset,
  canZoomIn,
  canZoomOut,
  canReset,
  className,
}: UIMapControlsProps) => (
  <BaseButtonGroup ariaLabel="Ukuran peta" attached size="xs" variant="outline" className={className}>
    <BaseIconButton ariaLabel="Perkecil peta" title="Perkecil" icon={<Minus className={ICON} />} isDisabled={!canZoomOut} onClick={onZoomOut} />
    <BaseIconButton ariaLabel="Perbesar peta" title="Perbesar" icon={<Plus className={ICON} />} isDisabled={!canZoomIn} onClick={onZoomIn} />
    <BaseIconButton ariaLabel="Kembalikan posisi peta" title="Kembalikan posisi" icon={<RotateCcw className={ICON} />} isDisabled={!canReset} onClick={onReset} />
  </BaseButtonGroup>
);

export default UIMapControls;
