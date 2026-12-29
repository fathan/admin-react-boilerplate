import { useState } from "react";

import AppSelect2, { type Select2Fetcher, type Select2Option } from "@/components/shared/organisms/AppSelect2";
import { api } from "@/services/api";
import type { ApiResponse, PaginatedData } from "@/types/api.types";

interface CrudRelationSelectProps<Id extends number | string> {
  name: string;
  label: string;
  /** Endpoint daftar modul lain, mis. `"/cms/categories"`. */
  endpoint: string;
  /** Field yang ditampilkan sebagai nama. Default: `"name"`. */
  labelKey?: string;
  /** Id data yang dipilih. */
  value: Id | null;
  onChange: (id: Id | null) => void;
  /** Nama data yang sudah tersimpan, supaya tidak perlu diambil lagi. */
  selectedLabel?: string;
  error?: string;
  isRequired?: boolean;
}

/** Pilih satu data dari modul lain, dengan pencarian ke server dan dimuat per halaman. */
const CrudRelationSelect = <Id extends number | string>({
  name,
  label,
  endpoint,
  labelKey = "name",
  value,
  onChange,
  selectedLabel,
  error,
  isRequired,
}: CrudRelationSelectProps<Id>) => {
  // Disimpan sendiri, karena daftar pilihannya berganti saat pengguna mencari
  const [chosen, setChosen] = useState<Select2Option | null>(null);

  const fetcher: Select2Fetcher = async ({ search, page, pageSize }) => {
    const { data } = await api.get<ApiResponse<PaginatedData<{ id: Id } & Record<string, unknown>>>>(endpoint, {
      params: { search: search.trim() || undefined, page, per_page: pageSize },
    });
    const { data: items, meta } = data.data;
    return {
      options: items.map((item) => ({ value: item.id, label: String(item[labelKey]) })),
      hasMore: meta.current_page < meta.last_page,
    };
  };

  const getSelected = () => {
    if (value === null) return null;
    return chosen?.value === value ? chosen : { value, label: selectedLabel ?? `#${value}` };
  };

  return (
    <AppSelect2
      name={name}
      label={label}
      error={error}
      isRequired={isRequired}
      placeholder={`Select ${label.toLowerCase()}`}
      fetcher={fetcher}
      queryKey={["relation", endpoint, labelKey]}
      value={getSelected()}
      onChange={(option) => {
        const next = Array.isArray(option) ? null : option;
        setChosen(next);
        onChange(next ? (next.value as Id) : null);
      }}
    />
  );
};

export default CrudRelationSelect;
