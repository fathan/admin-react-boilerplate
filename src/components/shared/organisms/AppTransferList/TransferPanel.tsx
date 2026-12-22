import { useState } from "react";
import { Checkbox } from "@chakra-ui/react";

import UISearchField from "@/components/shared/molecules/UISearchField";

import type { TransferItem } from "./types";

type TransferPanelProps = {
  title: string;
  items: TransferItem[];
  checked: Set<string>;
  onCheckedChange: (checked: Set<string>) => void;
  searchable: boolean;
  disabled: boolean;
  height: number;
  emptyText: string;
};

/** Satu sisi daftar: pilih semua, pencarian, dan item. */
export const TransferPanel = ({
  title,
  items,
  checked,
  onCheckedChange,
  searchable,
  disabled,
  height,
  emptyText,
}: TransferPanelProps) => {
  const [search, setSearch] = useState("");

  const keyword = search.trim().toLowerCase();
  const shown = items.filter(({ label, description }) =>
    `${label} ${description ?? ""}`.toLowerCase().includes(keyword)
  );
  const selectable = shown.filter((item) => !item.disabled);
  const checkedShown = selectable.filter(({ value }) => checked.has(value)).length;
  const isAllChecked = selectable.length > 0 && checkedShown === selectable.length;

  const toggle = (values: string[], isChecked: boolean) => {
    const next = new Set(checked);
    values.forEach((value) => {
      if (isChecked) next.add(value);
      else next.delete(value);
    });
    onCheckedChange(next);
  };

  return (
    <div
      role="group"
      aria-label={title}
      className="flex min-w-0 flex-col rounded-lg border border-solid border-gray-200 dark:border-white/10"
    >
      <div className="flex items-center justify-between gap-3 border-0 border-b border-solid border-gray-200 px-4 py-3 dark:border-white/10">
        <Checkbox.Root
          size="sm"
          checked={isAllChecked ? true : checkedShown > 0 ? "indeterminate" : false}
          disabled={disabled || selectable.length === 0}
          onCheckedChange={() =>
            toggle(
              selectable.map(({ value }) => value),
              !isAllChecked
            )
          }
        >
          <Checkbox.HiddenInput aria-label={`Pilih semua di ${title}`} />
          <Checkbox.Control />
          <Checkbox.Label>{title}</Checkbox.Label>
        </Checkbox.Root>
        <span className="shrink-0 text-xs text-gray-500 dark:text-gray-400">
          {checked.size > 0 ? `${checked.size} dari ${items.length} dipilih` : `${items.length} item`}
        </span>
      </div>

      {searchable && (
        <div className="px-3 pt-3">
          <UISearchField placeholder={`Cari di ${title}`} debounceMs={150} disabled={disabled} onSearch={setSearch} />
        </div>
      )}

      <ul className="overflow-y-auto p-2" style={{ height }}>
        {shown.length === 0 && (
          <li className="px-2 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
            {keyword ? "Tidak ada yang cocok" : emptyText}
          </li>
        )}
        {shown.map((item) => (
          <li key={item.value}>
            <Checkbox.Root
              size="sm"
              alignItems="flex-start"
              checked={checked.has(item.value)}
              disabled={disabled || item.disabled}
              onCheckedChange={(details) => toggle([item.value], details.checked === true)}
              className="flex w-full cursor-pointer rounded-md px-2 py-2 hover:bg-gray-100 dark:hover:bg-white/5"
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control className="mt-0.5" />
              <Checkbox.Label className="min-w-0 flex-1">
                <span className="block break-words">{item.label}</span>
                {item.description && (
                  <span className="block text-xs font-normal text-gray-500 dark:text-gray-400">
                    {item.description}
                  </span>
                )}
              </Checkbox.Label>
            </Checkbox.Root>
          </li>
        ))}
      </ul>
    </div>
  );
};
