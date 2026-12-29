/** Angka di halaman panduan. Dicocokkan dengan konfigurasi dan kode oleh `designSystem.test.mjs`. */

/** Tinggi tombol dan ukuran ikon di dalamnya, dalam piksel. */
export const BUTTON_SIZES = [
  { size: "2xs", height: 24, icon: 14, use: "Hindari untuk layar sentuh." },
  { size: "xs", height: 32, icon: 16, use: "Tombol di dalam baris tabel." },
  { size: "sm", height: 36, icon: 16, use: "Toolbar dan tombol di dalam kartu." },
  { size: "md", height: 40, icon: 20, use: "Bawaan. Tombol form dan halaman." },
  { size: "lg", height: 44, icon: 20, use: "Tombol utama di layar sentuh." },
] as const;

/** Ukuran ikon di luar tombol. */
export const ICON_SIZES = [
  { className: "h-3.5 w-3.5", px: 14, use: "Aksi baris tabel, dan ikon di samping teks text-xs." },
  { className: "h-4 w-4", px: 16, use: "Di samping teks text-sm: menu, isian, keterangan." },
  { className: "h-5 w-5", px: 20, use: "Header, sidebar, dan judul kartu." },
  { className: "h-6 w-6", px: 24, use: "Ikon yang berdiri sendiri, mis. di kartu statistik." },
];

/** Ikon panah yang dicerminkan `src/styles/index.css` di mode RTL. */
export const MIRRORED_ICONS = [
  "chevron-left",
  "chevron-right",
  "chevrons-left",
  "chevrons-right",
  "arrow-left",
  "arrow-right",
  "panel-left",
];

/** Banyaknya warna `CHART_PALETTE` yang masih bisa dibedakan oleh pembaca buta warna. */
export const MAX_CHART_SERIES = 7;
