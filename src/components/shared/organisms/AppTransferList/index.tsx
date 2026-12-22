import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

import { TransferPanel } from "./TransferPanel";
import type { TransferItem } from "./types";

export type { TransferItem } from "./types";

export interface AppTransferListProps {
  /** Semua item, dari kedua sisi. */
  items: TransferItem[];
  /** `value` item di sisi kanan, sesuai urutan dipindahkan (mode terkontrol). */
  value?: string[];
  /** Nilai awal untuk mode tidak terkontrol. */
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Judul sisi kiri dan kanan. Default: `["Tersedia", "Dipilih"]`. */
  titles?: [string, string];
  /** Default: `true`. */
  searchable?: boolean;
  disabled?: boolean;
  /** Tinggi daftar (px). Default: `280`. */
  height?: number;
  emptyText?: string;
  className?: string;
}

const NONE: Set<string> = new Set();

/**
 * Organism: pindahkan item di antara dua daftar, mis. mengatur permission sebuah role.
 */
const AppTransferList = ({
  items,
  value,
  defaultValue = [],
  onChange,
  titles = ["Tersedia", "Dipilih"],
  searchable = true,
  disabled = false,
  height = 280,
  emptyText = "Belum ada item",
  className = "",
}: AppTransferListProps) => {
  const [internal, setInternal] = useState(defaultValue);
  const [checkedLeft, setCheckedLeft] = useState(NONE);
  const [checkedRight, setCheckedRight] = useState(NONE);

  const selected = value ?? internal;
  const selectedSet = new Set(selected);
  const itemByValue = new Map(items.map((item) => [item.value, item]));

  const leftItems = items.filter((item) => !selectedSet.has(item.value));
  const rightItems = selected.flatMap((itemValue) => itemByValue.get(itemValue) ?? []);

  // Buang centang milik item yang sudah pindah atau hilang karena props berubah
  const keepMovable = (checked: Set<string>, panelItems: TransferItem[]) =>
    new Set(panelItems.filter((item) => !item.disabled && checked.has(item.value)).map((item) => item.value));
  const leftChecked = keepMovable(checkedLeft, leftItems);
  const rightChecked = keepMovable(checkedRight, rightItems);

  const commit = (next: string[]) => {
    setCheckedLeft(NONE);
    setCheckedRight(NONE);
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const [leftTitle, rightTitle] = titles;
  const panelProps = { searchable, disabled, height, emptyText };

  return (
    <div className={`grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_auto_1fr] ${className}`}>
      <TransferPanel
        {...panelProps}
        title={leftTitle}
        items={leftItems}
        checked={leftChecked}
        onCheckedChange={setCheckedLeft}
      />

      <div className="flex justify-center gap-2 md:flex-col">
        <BaseIconButton
          ariaLabel={`Pindahkan ${leftChecked.size} item ke ${rightTitle}`}
          title={`Pindahkan ke ${rightTitle}`}
          icon={<ChevronRight className="h-4 w-4 rotate-90 md:rotate-0" />}
          size="sm"
          variant="outline"
          disabled={disabled || leftChecked.size === 0}
          onClick={() => commit([...selected, ...leftChecked])}
        />
        <BaseIconButton
          ariaLabel={`Pindahkan ${rightChecked.size} item ke ${leftTitle}`}
          title={`Pindahkan ke ${leftTitle}`}
          icon={<ChevronLeft className="h-4 w-4 rotate-90 md:rotate-0" />}
          size="sm"
          variant="outline"
          disabled={disabled || rightChecked.size === 0}
          onClick={() => commit(selected.filter((itemValue) => !rightChecked.has(itemValue)))}
        />
      </div>

      <TransferPanel
        {...panelProps}
        title={rightTitle}
        items={rightItems}
        checked={rightChecked}
        onCheckedChange={setCheckedRight}
      />
    </div>
  );
};

export default AppTransferList;
