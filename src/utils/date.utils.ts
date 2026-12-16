import { format, isValid, parseISO } from "date-fns";

/** Tanggal ISO dari API menjadi "15 Jan 2026". Nilai kosong atau rusak menjadi "-". */
export const formatDate = (value?: string | null) => {
  const date = value ? parseISO(value) : null;
  return date && isValid(date) ? format(date, "d MMM yyyy") : "-";
};
