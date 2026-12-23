import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";

import type { ApiError } from "@/types/api.types";

/**
 * Tampilkan pesan validasi dari server (422) di field masing-masing:
 *
 *   mutate(payload, { onError: (error) => setServerErrors(error, setError) });
 */
export const setServerErrors = <T extends FieldValues>(error: unknown, setError: UseFormSetError<T>) => {
  const { errors } = (error ?? {}) as Partial<ApiError>;

  Object.entries(errors ?? {}).forEach(([field, messages], index) => {
    setError(
      field as FieldPath<T>,
      { type: "server", message: messages[0] },
      { shouldFocus: index === 0 }
    );
  });
};

/**
 * Isi `setValueAs` untuk input angka. Kotak kosong menjadi `null`, bukan `NaN` seperti `valueAsNumber`:
 *
 *   register("price", { setValueAs: toNumber })
 */
export const toNumber = (value: unknown): number | null =>
  value === "" || value === null || value === undefined ? null : Number(value);
