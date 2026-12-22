import { format, isValid, parse } from "date-fns";

export type DateInputType = "date" | "datetime-local" | "month" | "week";

/** Format nilai yang dipakai browser, apa pun bahasa tampilannya. */
const VALUE_FORMATS: Record<DateInputType, string> = {
  date: "yyyy-MM-dd",
  "datetime-local": "yyyy-MM-dd'T'HH:mm",
  month: "yyyy-MM",
  week: "RRRR-'W'II",
};

/** `Date` ke nilai input, mis. `"2026-01-17"`. Tanggal kosong atau tidak valid menjadi `""`. */
export const toDateInputValue = (date: Date | null | undefined, type: DateInputType = "date"): string =>
  date && isValid(date) ? format(date, VALUE_FORMATS[type]) : "";

/** Nilai input ke `Date` di zona waktu lokal. Bulan dan minggu menjadi hari pertamanya. */
export const parseDateInputValue = (value: string, type: DateInputType = "date"): Date | null => {
  // Browser menambahkan detik ke datetime-local jika `step` di bawah satu menit
  const text = type === "datetime-local" ? value.slice(0, 16) : value;
  const date = parse(text, VALUE_FORMATS[type], new Date(2000, 0, 1));
  return isValid(date) ? date : null;
};
