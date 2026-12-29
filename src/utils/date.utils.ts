import { format, isValid, parseISO } from "date-fns";

/** Tanggal ISO dari API menjadi "15 Jan 2026". Nilai kosong atau rusak menjadi "-". */
export const formatDate = (value?: string | null) => {
  const date = value ? parseISO(value) : null;
  return date && isValid(date) ? format(date, "d MMM yyyy") : "-";
};

/** Tanggal ISO dari API menjadi "15 Jan 2026, 10:00", di zona waktu pengguna. Nilai kosong atau rusak menjadi "-". */
export const formatDateTime = (value?: string | null) => {
  const date = value ? parseISO(value) : null;
  return date && isValid(date) ? format(date, "d MMM yyyy, HH:mm") : "-";
};

/** Tanggal ISO dari API menjadi nilai input `datetime-local`, mis. "2026-01-15T10:00". */
export const toDateTimeInput = (value?: string | null) => {
  const date = value ? parseISO(value) : null;
  return date && isValid(date) ? format(date, "yyyy-MM-dd'T'HH:mm") : "";
};

/** Kebalikan `toDateTimeInput`: waktu setempat menjadi ISO UTC untuk API, mis. "2026-01-15T03:00:00.000Z". */
export const fromDateTimeInput = (value: string) => new Date(value).toISOString();
