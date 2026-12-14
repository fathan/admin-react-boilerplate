import { format } from "date-fns";
import { parseDate, type DateValue } from "@chakra-ui/react";

import type {
  AppDateInput,
  AppDateSelectionMode,
  AppDateValue,
} from "./types";

/**
 * Helper murni untuk mengubah tanggal JS (`Date`/string) ke format kalender Chakra (`DateValue`) dan sebaliknya.
 * Semua konversi memakai tanggal lokal, jadi tidak ada geser hari akibat zona waktu.
 */

/** `Date` atau string "yyyy-MM-dd" → `DateValue` */
export const toDateValue = (input: AppDateInput): DateValue =>
  typeof input === "string"
    ? parseDate(input.slice(0, 10))
    : parseDate(format(input, "yyyy-MM-dd"));

/** `DateValue` → `Date` lokal (jam 00:00) */
export const toJsDate = (value: DateValue): Date =>
  new Date(value.year, value.month - 1, value.day);

/** Nilai komponen (apa pun bentuknya) → daftar `DateValue` untuk Chakra */
export const toDateValues = (
  value: AppDateValue | AppDateInput | AppDateInput[] | undefined,
): DateValue[] => {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value.map(toDateValue);
  return [toDateValue(value)];
};

/** Daftar `DateValue` dari Chakra → nilai komponen sesuai mode */
export const fromDateValues = (
  values: DateValue[],
  mode: AppDateSelectionMode,
): AppDateValue => {
  if (mode === "single") {
    return values[0] ? toJsDate(values[0]) : null;
  }
  return values.map(toJsDate);
};

/** Tanggal 1 pada bulan yang sama, untuk tipe pemilihan bulan-tahun */
export const toStartOfMonth = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), 1);

/** Nilai kosong sesuai mode */
export const emptyValue = (mode: AppDateSelectionMode): AppDateValue =>
  mode === "single" ? null : [];
