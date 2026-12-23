import type { MapTooltipDetail } from "@/components/shared/molecules/UIMapTooltip";

export type Island = "sumatra" | "jawa" | "nusra" | "kalimantan" | "sulawesi" | "maluku" | "papua";

export interface Province {
  /** Kode Kemendagri, mis. `"31"` untuk DKI Jakarta. */
  code: string;
  name: string;
  island: Island;
  /** Titik tengah pulau terbesarnya, dalam koordinat peta. */
  center: [number, number];
  path: string;
  isSmall?: boolean;
}

export interface ProvinceDatum {
  /** Kode Kemendagri, mis. `"31"`. Kode yang tidak dikenal diabaikan. */
  code: string;
  /** Hanya supaya datanya mudah dibaca. Peta memakai nama bawaannya. */
  name?: string;
  /** Menentukan warna provinsi, dan tampil di keterangan. */
  value?: number | null;
  /** Baris tambahan di keterangan dan tabel. */
  details?: MapTooltipDetail[];
  /** Warna tetap, mis. untuk kategori. Mengalahkan warna dari `value`. */
  color?: string;
  /** Warna hover khusus provinsi ini. */
  hoverColor?: string;
}
