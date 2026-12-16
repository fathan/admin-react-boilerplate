import { Button, NativeSelect } from "@chakra-ui/react";
import { ListFilter, X } from "lucide-react";

import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import UIPopover from "@/components/shared/molecules/UIPopover";
import type { TableFilterValues } from "@/types/datatable.types";
import { formatDate } from "@/utils/date.utils";
import type { FilterField } from "@/utils/table-filter.utils";

interface UIDataTableFilterProps {
  fields: FilterField[];
  values: TableFilterValues;
  /** `value` kosong berarti filter dihapus */
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

/** Tombol "Filter" di toolbar tabel, dengan panel berisi semua filter. */
export const UIDataTableFilterButton = ({ fields, values, onChange, onClear }: UIDataTableFilterProps) => {
  const activeCount = Object.keys(values).length;

  return (
    <UIPopover
      title="Filter"
      width="80"
      trigger={
        <Button variant="outline">
          <ListFilter />
          Filter
          {activeCount > 0 && (
            <span
              aria-hidden="true"
              className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-digital-blue-500 px-1.5 text-xs text-white"
            >
              {activeCount}
            </span>
          )}
        </Button>
      }
    >
      {fields.map(({ key, label, options }) => (
        <UIFormField key={key} label={label}>
          {options ? (
            <NativeSelect.Root>
              <NativeSelect.Field value={values[key] ?? ""} onChange={(event) => onChange(key, event.target.value)}>
                <option value="">All</option>
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          ) : (
            <BaseTextInput
              name={key}
              type="date"
              value={values[key] ?? ""}
              onChange={(event) => onChange(key, event.target.value)}
              className="dark:[color-scheme:dark]"
            />
          )}
        </UIFormField>
      ))}

      <Button variant="ghost" size="sm" width="full" disabled={activeCount === 0} onClick={onClear}>
        Clear all
      </Button>
    </UIPopover>
  );
};

/** Filter yang sedang aktif, masing-masing bisa dihapus. */
export const UIDataTableActiveFilters = ({
  fields,
  values,
  onChange,
}: Omit<UIDataTableFilterProps, "onClear">) => {
  const activeFields = fields.filter(({ key }) => values[key]);
  if (!activeFields.length) return null;

  return (
    <ul className="flex flex-wrap gap-2">
      {activeFields.map(({ key, label, options }) => {
        const value = values[key]!;
        const text = `${label}: ${options ? options.find((option) => option.value === value)?.label ?? value : formatDate(value)}`;

        return (
          <li
            key={key}
            className="flex items-center gap-1.5 rounded-full bg-digital-blue-50 py-1 pl-3 pr-1.5 text-sm text-digital-blue-700 dark:bg-digital-blue-500/15 dark:text-digital-blue-200"
          >
            {text}
            <button
              type="button"
              aria-label={`Remove filter ${text}`}
              onClick={() => onChange(key, "")}
              className="flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-200 hover:bg-digital-blue-200 dark:hover:bg-digital-blue-500/30"
            >
              <X className="h-3 w-3" />
            </button>
          </li>
        );
      })}
    </ul>
  );
};
