import { Minus, Plus, Trash2 } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

export interface BaseQuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Nama barangnya, untuk pembaca layar. */
  label: string;
  /** Default: `1`. Isi `0` supaya tombol kurang berubah menjadi hapus di angka 1. */
  min?: number;
  max?: number;
}

const ICON = "h-4 w-4";

/** Atom: tombol kurang dan tambah untuk jumlah barang. */
const BaseQuantityStepper = ({ value, onChange, label, min = 1, max = Infinity }: BaseQuantityStepperProps) => {
  const isRemoving = value - 1 <= 0 && min <= 0;

  return (
    <div role="group" aria-label={`Jumlah ${label}`} className="flex shrink-0 items-center">
      <BaseIconButton
        ariaLabel={isRemoving ? `Hapus ${label}` : `Kurangi ${label}`}
        size="xs"
        variant="outline"
        icon={isRemoving ? <Trash2 className={ICON} /> : <Minus className={ICON} />}
        isDisabled={value <= min}
        onClick={() => onChange(value - 1)}
      />
      <span aria-live="polite" className="min-w-8 text-center text-sm font-semibold tabular-nums">
        {value}
      </span>
      <BaseIconButton
        ariaLabel={`Tambah ${label}`}
        size="xs"
        variant="outline"
        icon={<Plus className={ICON} />}
        isDisabled={value >= max}
        onClick={() => onChange(value + 1)}
      />
    </div>
  );
};

export default BaseQuantityStepper;
