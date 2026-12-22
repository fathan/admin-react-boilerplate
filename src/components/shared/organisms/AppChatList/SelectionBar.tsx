import { X } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseTooltip from "@/components/shared/atoms/BaseTooltip";
import type { UIDropdownMenuItem } from "@/components/shared/molecules/UIDropdownMenu";

type SelectionBarProps = {
  count: number;
  isAllSelected: boolean;
  onToggleAll: () => void;
  /** Aksi yang sama dengan menu tiap baris. `label` harus teks. */
  actions: (UIDropdownMenuItem & { label: string })[];
  onClose: () => void;
};

/** Pengganti bagian atas daftar selama mode pilih. */
export const SelectionBar = ({ count, isAllSelected, onToggleAll, actions, onClose }: SelectionBarProps) => (
  <div role="toolbar" aria-label="Aksi untuk percakapan terpilih" className="flex flex-col gap-2 px-3 py-3">
    <div className="flex items-center gap-2">
      <BaseIconButton ariaLabel="Selesai memilih" size="sm" variant="ghost" icon={<X />} onClick={onClose} />
      <span role="status" className="flex-1 text-sm font-semibold">
        {count} dipilih
      </span>
      <button
        type="button"
        onClick={onToggleAll}
        className="cursor-pointer rounded px-2 py-1 text-xs font-medium text-digital-blue-600 hover:underline dark:text-digital-blue-300"
      >
        {isAllSelected ? "Batal pilih semua" : "Pilih semua"}
      </button>
    </div>
    <div className="flex gap-1">
      {actions
        .filter((action) => !action.hidden)
        .map((action) => (
          <BaseTooltip key={action.value} content={action.label}>
            <BaseIconButton
              ariaLabel={action.label}
              size="sm"
              variant="ghost"
              color={action.color}
              icon={<>{action.icon}</>}
              isDisabled={count === 0}
              onClick={action.onSelect}
            />
          </BaseTooltip>
        ))}
    </div>
  </div>
);
