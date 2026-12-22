import { Input, type InputProps } from "@chakra-ui/react";
import type { UseFormRegisterReturn } from "react-hook-form";

import { useFieldControlId } from "@/hooks/shared/useFieldControlId";

import { toDateInputValue, type DateInputType } from "./utils";

export interface BaseDateInputProps extends Omit<InputProps, "type" | "min" | "max"> {
  name: string;
  /** Default: `"date"`. */
  type?: DateInputType;
  /** Batas awal: `Date`, atau teks dengan format yang sama seperti nilainya. */
  min?: Date | string;
  /** Batas akhir: `Date`, atau teks dengan format yang sama seperti nilainya. */
  max?: Date | string;
  /** Hasil dari `register()` react-hook-form. */
  registration?: UseFormRegisterReturn;
}

/** Firefox desktop dan Safari di Mac menampilkan `month` dan `week` sebagai kotak teks biasa. */
const TEXT_FALLBACK: Partial<Record<DateInputType, { placeholder: string; pattern: string }>> = {
  month: { placeholder: "YYYY-MM", pattern: "[0-9]{4}-(0[1-9]|1[0-2])" },
  week: { placeholder: "YYYY-Www", pattern: "[0-9]{4}-W(0[1-9]|[1-4][0-9]|5[0-3])" },
};

/**
 * Atom tanggal bawaan browser: tanggal, tanggal dan jam, bulan, atau minggu. Nilainya teks.
 * Untuk tampilan yang sama di semua browser atau rentang tanggal, pakai `AppDatePicker`.
 */
export function BaseDateInput({
  name,
  type = "date",
  min,
  max,
  registration,
  className = "",
  ...inputProps
}: BaseDateInputProps) {
  const id = useFieldControlId(name);
  const toLimit = (limit?: Date | string) => (limit instanceof Date ? toDateInputValue(limit, type) : limit);

  return (
    <Input
      id={id}
      name={name}
      type={type}
      min={toLimit(min)}
      max={toLimit(max)}
      {...TEXT_FALLBACK[type]}
      {...registration}
      {...inputProps}
      className={`dark:[color-scheme:dark] ${className}`}
    />
  );
}

export default BaseDateInput;
