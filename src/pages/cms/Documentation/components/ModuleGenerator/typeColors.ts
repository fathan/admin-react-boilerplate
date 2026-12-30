import type { BaseBadgeProps } from "@/components/shared/atoms/BaseBadge";

/** Warna kelompok tipe field, sama di tabel, contoh, dan Penyusun Perintah. */
export const TYPE_GROUP_COLORS: Record<string, BaseBadgeProps["colorPalette"]> = {
  Teks: "blue",
  Angka: "green",
  Waktu: "purple",
  Pilihan: "orange",
  File: "pink",
};
