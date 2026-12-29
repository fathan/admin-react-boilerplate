import type { TableFilter, TableFilterValues } from "@/types/datatable.types";

export interface FilterField {
  /** Nama query param */
  key: string;
  label: string;
  /** Kosong berarti input tanggal */
  options?: { label: string; value: string }[];
}

/** Satu input per nilai: rentang tanggal menjadi dua field, dari dan sampai. */
export const getFilterFields = (filters: TableFilter[]): FilterField[] =>
  filters.flatMap((filter) =>
    filter.type === "select"
      ? [{ key: filter.key, label: filter.label, options: filter.options }]
      : [
          { key: `${filter.key}_from`, label: `${filter.label} from` },
          { key: `${filter.key}_to`, label: `${filter.label} to` },
        ]
  );

/** Filter di browser, untuk tabel yang datanya dimuat sekaligus. */
export const matchesFilters = (row: object, filters: TableFilter[], values: TableFilterValues) =>
  filters.every((filter) => {
    const raw = (row as Record<string, unknown>)[filter.key];
    const value = String(raw ?? "");

    if (filter.type === "select") {
      const selected = values[filter.key];
      // Filter Yes/No memakai "1" dan "0", sama seperti yang dikirim ke server
      return !selected || value === selected || (typeof raw === "boolean" && String(Number(raw)) === selected);
    }

    const date = value.slice(0, 10);
    const from = values[`${filter.key}_from`];
    const to = values[`${filter.key}_to`];
    return (!from || date >= from) && (!to || date <= to);
  });
