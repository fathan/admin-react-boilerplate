/**
 * Daftar token di halaman Design System. Nama kelas ditulis utuh karena Tailwind tidak mengenali nama yang dirangkai.
 *
 * Nilai warna, ukuran huruf, sudut, dan bayangan tidak ditulis di sini: halamannya membaca langsung dari browser.
 * Angka yang terpaksa ditulis dicocokkan dengan konfigurasi dan kode oleh `designSystem.test.mjs`.
 */

/** Skala yang mengikuti warna aksen pilihan user. */
export const ACCENT_SCALES = {
  "primary": [
    "bg-primary-50",
    "bg-primary-100",
    "bg-primary-200",
    "bg-primary-300",
    "bg-primary-400",
    "bg-primary-500",
    "bg-primary-600",
    "bg-primary-700",
    "bg-primary-800",
    "bg-primary-900",
    "bg-primary-950",
  ],
  "digital-blue": [
    "bg-digital-blue-50",
    "bg-digital-blue-100",
    "bg-digital-blue-200",
    "bg-digital-blue-300",
    "bg-digital-blue-400",
    "bg-digital-blue-500",
    "bg-digital-blue-600",
    "bg-digital-blue-700",
    "bg-digital-blue-800",
    "bg-digital-blue-900",
    "bg-digital-blue-950",
  ],
} as const;

/** Bawaan Tailwind yang dipakai aplikasi dan tidak ikut berganti. */
export const FIXED_SCALES = {
  gray: [
    "bg-gray-50",
    "bg-gray-100",
    "bg-gray-200",
    "bg-gray-300",
    "bg-gray-400",
    "bg-gray-500",
    "bg-gray-600",
    "bg-gray-700",
    "bg-gray-800",
    "bg-gray-900",
    "bg-gray-950",
  ],
  blue: [
    "bg-blue-50",
    "bg-blue-100",
    "bg-blue-200",
    "bg-blue-300",
    "bg-blue-400",
    "bg-blue-500",
    "bg-blue-600",
    "bg-blue-700",
    "bg-blue-800",
    "bg-blue-900",
    "bg-blue-950",
  ],
  green: [
    "bg-green-50",
    "bg-green-100",
    "bg-green-200",
    "bg-green-300",
    "bg-green-400",
    "bg-green-500",
    "bg-green-600",
    "bg-green-700",
    "bg-green-800",
    "bg-green-900",
    "bg-green-950",
  ],
  yellow: [
    "bg-yellow-50",
    "bg-yellow-100",
    "bg-yellow-200",
    "bg-yellow-300",
    "bg-yellow-400",
    "bg-yellow-500",
    "bg-yellow-600",
    "bg-yellow-700",
    "bg-yellow-800",
    "bg-yellow-900",
    "bg-yellow-950",
  ],
  red: [
    "bg-red-50",
    "bg-red-100",
    "bg-red-200",
    "bg-red-300",
    "bg-red-400",
    "bg-red-500",
    "bg-red-600",
    "bg-red-700",
    "bg-red-800",
    "bg-red-900",
    "bg-red-950",
  ],
} as const;

/** Terdaftar di tailwind.config.js, tetapi (nyaris) tidak dipakai. */
export const EXTRA_SCALES = {
  brand: [
    "bg-brand-50",
    "bg-brand-100",
    "bg-brand-200",
    "bg-brand-300",
    "bg-brand-400",
    "bg-brand-500",
    "bg-brand-600",
    "bg-brand-700",
    "bg-brand-800",
    "bg-brand-900",
  ],
  accent: [
    "bg-accent-50",
    "bg-accent-100",
    "bg-accent-200",
    "bg-accent-300",
    "bg-accent-400",
    "bg-accent-500",
    "bg-accent-600",
    "bg-accent-700",
    "bg-accent-800",
    "bg-accent-900",
  ],
  success: [
    "bg-success-50",
    "bg-success-100",
    "bg-success-200",
    "bg-success-300",
    "bg-success-400",
    "bg-success-500",
    "bg-success-600",
    "bg-success-700",
    "bg-success-800",
    "bg-success-900",
  ],
  warning: [
    "bg-warning-50",
    "bg-warning-100",
    "bg-warning-200",
    "bg-warning-300",
    "bg-warning-400",
    "bg-warning-500",
    "bg-warning-600",
    "bg-warning-700",
    "bg-warning-800",
    "bg-warning-900",
  ],
  error: [
    "bg-error-50",
    "bg-error-100",
    "bg-error-200",
    "bg-error-300",
    "bg-error-400",
    "bg-error-500",
    "bg-error-600",
    "bg-error-700",
    "bg-error-800",
    "bg-error-900",
  ],
  neutral: [
    "bg-neutral-50",
    "bg-neutral-100",
    "bg-neutral-200",
    "bg-neutral-300",
    "bg-neutral-400",
    "bg-neutral-500",
    "bg-neutral-600",
    "bg-neutral-700",
    "bg-neutral-800",
    "bg-neutral-900",
  ],
} as const;

export interface ColorToken {
  className: string;
  /** Variabel CSS asalnya, di src/styles/index.css. */
  variable: string;
  /** Token Chakra dengan nilai yang sama di mode gelap. */
  chakra?: string;
  use: string;
}

export const SURFACE_TOKENS: ColorToken[] = [
  { className: "bg-cms-page", variable: "--cms-page", use: "Latar halaman CMS dan header saat di posisi atas." },
  { className: "bg-cms-header", variable: "--cms-header", use: "Header saat halaman digulir." },
  { className: "bg-dark-page", variable: "--dark-page", chakra: "bg", use: "Mode gelap: latar halaman." },
  { className: "bg-dark-surface", variable: "--dark-surface", chakra: "bg.panel", use: "Mode gelap: kartu, tabel, sidebar." },
  { className: "bg-dark-subtle", variable: "--dark-subtle", chakra: "bg.subtle", use: "Mode gelap: baris selang-seling." },
  { className: "bg-dark-raised", variable: "--dark-raised", chakra: "bg.muted", use: "Mode gelap: menu, popover, dan kotak melayang." },
  { className: "bg-dark-hover", variable: "--dark-hover", chakra: "bg.emphasized", use: "Mode gelap: baris yang disorot kursor." },
];

export const SIDEBAR_TOKENS: ColorToken[] = [
  { className: "bg-sidebar", variable: "--sidebar-bg", use: "Latar sidebar." },
  { className: "bg-sidebar-border", variable: "--sidebar-border", use: "Garis tepi dan pemisah." },
  { className: "bg-sidebar-title", variable: "--sidebar-title", use: "Nama aplikasi." },
  { className: "bg-sidebar-text", variable: "--sidebar-text", use: "Teks dan ikon menu." },
  { className: "bg-sidebar-text-hover", variable: "--sidebar-text-hover", use: "Teks menu saat disorot kursor." },
  { className: "bg-sidebar-muted", variable: "--sidebar-muted", use: "Judul grup menu." },
  { className: "bg-sidebar-hover", variable: "--sidebar-hover", use: "Latar menu saat disorot kursor." },
  { className: "bg-sidebar-current", variable: "--sidebar-current", use: "Latar menu halaman yang terbuka." },
  { className: "bg-sidebar-current-text", variable: "--sidebar-current-text", use: "Teks menu halaman yang terbuka." },
  { className: "bg-sidebar-logo", variable: "--sidebar-logo", use: "Kotak logo." },
  { className: "bg-sidebar-focus", variable: "--sidebar-focus", use: "Garis fokus keyboard." },
];

/** Variabel yang dipakai langsung lewat `var(...)`, tanpa kelas Tailwind sendiri. */
export const OTHER_VARIABLES = [
  { variable: "--dark-selected", use: "Mode gelap: baris tabel terpilih." },
  { variable: "--row-hover", use: "Mode terang: baris UITable yang disorot kursor." },
  { variable: "--skeleton-color", use: "Warna dasar skeleton." },
  { variable: "--skeleton-shine-color", use: "Kilau yang lewat di atas skeleton." },
  { variable: "--theme-tint", use: "Warna aksen yang dicampurkan ke permukaan." },
];

/** Token Chakra yang diganti di src/components/ui/theme.ts. `variable` adalah variabel CSS buatan Chakra. */
export const CHAKRA_COLOR_TOKENS = [
  { token: "primary.solid", variable: "--chakra-colors-primary-solid", use: "Latar tombol utama." },
  { token: "primary.fg", variable: "--chakra-colors-primary-fg", use: "Teks berwarna aksen." },
  { token: "primary.subtle", variable: "--chakra-colors-primary-subtle", use: "Latar tipis berwarna aksen." },
  { token: "primary.muted", variable: "--chakra-colors-primary-muted", use: "Latar tipis, setingkat lebih kuat." },
  { token: "primary.emphasized", variable: "--chakra-colors-primary-emphasized", use: "Latar tipis, paling kuat." },
  { token: "primary.border", variable: "--chakra-colors-primary-border", use: "Garis berwarna aksen." },
  { token: "primary.focusRing", variable: "--chakra-colors-primary-focus-ring", use: "Garis fokus keyboard." },
  { token: "primary.contrast", variable: "--chakra-colors-primary-contrast", use: "Teks di atas primary.solid." },
  { token: "bg", variable: "--chakra-colors-bg", use: "Latar halaman." },
  { token: "bg.panel", variable: "--chakra-colors-bg-panel", use: "Kartu dan dialog." },
  { token: "bg.subtle", variable: "--chakra-colors-bg-subtle", use: "Baris selang-seling." },
  { token: "bg.muted", variable: "--chakra-colors-bg-muted", use: "Kotak yang sedikit menonjol." },
  { token: "bg.emphasized", variable: "--chakra-colors-bg-emphasized", use: "Yang disorot kursor." },
  { token: "border", variable: "--chakra-colors-border", use: "Garis biasa." },
  { token: "border.muted", variable: "--chakra-colors-border-muted", use: "Garis tipis." },
  { token: "border.subtle", variable: "--chakra-colors-border-subtle", use: "Garis paling tipis." },
  { token: "border.emphasized", variable: "--chakra-colors-border-emphasized", use: "Garis yang lebih tegas." },
  { token: "fg.subtle", variable: "--chakra-colors-fg-subtle", use: "Teks paling redup." },
  { token: "gray.subtle", variable: "--chakra-colors-gray-subtle", use: "Latar badge dan tombol abu-abu." },
  { token: "gray.muted", variable: "--chakra-colors-gray-muted", use: "Setingkat lebih kuat dari gray.subtle." },
  { token: "gray.emphasized", variable: "--chakra-colors-gray-emphasized", use: "Paling kuat dari ketiganya." },
  { token: "gray.border", variable: "--chakra-colors-gray-border", use: "Garis komponen abu-abu." },
];

/** Ukuran huruf Tailwind. `chakra` adalah nama ukuran yang sama besar di Chakra. */
export const FONT_SIZES = [
  { className: "text-xs", chakra: "xs", use: "Keterangan kecil, badge, judul grup menu." },
  { className: "text-sm", chakra: "sm", use: "Ukuran utama antarmuka: menu, tabel, form, tombol." },
  { className: "text-base", chakra: "md", use: "Bawaan halaman, dan nama halaman di header." },
  { className: "text-lg", chakra: "lg", use: "Judul kartu dan bagian." },
  { className: "text-xl", chakra: "xl", use: "Nama di halaman detail, dan judul halaman galat." },
  { className: "text-2xl", chakra: "2xl", use: "Angka utama di kartu statistik." },
  { className: "text-3xl", chakra: "3xl", use: "Judul halaman." },
  { className: "text-4xl", chakra: "4xl", use: "Judul tingkat 1 di AppEditor." },
  { className: "text-5xl", chakra: "5xl", use: "Pesan chat yang hanya berisi emoji." },
  { className: "text-6xl", chakra: "6xl", use: "Tulisan pembuka di halaman login gradasi." },
];

export const FONT_WEIGHTS = [
  { className: "font-normal", use: "Isi teks." },
  { className: "font-medium", use: "Menu, tombol, label form." },
  { className: "font-semibold", use: "Judul kartu dan bagian." },
  { className: "font-bold", use: "Judul halaman, angka utama, nama aplikasi." },
];

export const LINE_HEIGHTS = ["leading-none", "leading-tight", "leading-snug", "leading-normal", "leading-relaxed"];
export const LETTER_SPACINGS = ["tracking-tighter", "tracking-tight", "tracking-normal", "tracking-wide", "tracking-wider", "tracking-widest"];

/** `width` dipakai untuk menggambar batangnya. Angka yang sama berlaku untuk `p-*`, `m-*`, `gap-*`, dan `h-*`. */
export const SPACINGS = [
  { step: "0.5", width: "w-0.5" },
  { step: "1", width: "w-1" },
  { step: "1.5", width: "w-1.5" },
  { step: "2", width: "w-2" },
  { step: "2.5", width: "w-2.5" },
  { step: "3", width: "w-3" },
  { step: "4", width: "w-4" },
  { step: "5", width: "w-5" },
  { step: "6", width: "w-6" },
  { step: "8", width: "w-8" },
  { step: "10", width: "w-10" },
  { step: "12", width: "w-12" },
  { step: "16", width: "w-16" },
];

/** `chakra` adalah nama sudut yang sama besar di Chakra. */
export const RADII = [
  { className: "rounded-sm", chakra: "xs" },
  { className: "rounded", chakra: "sm" },
  { className: "rounded-md", chakra: "md" },
  { className: "rounded-lg", chakra: "lg" },
  { className: "rounded-xl", chakra: "xl" },
  { className: "rounded-2xl", chakra: "2xl" },
  { className: "rounded-3xl", chakra: "3xl" },
  { className: "rounded-full", chakra: "full" },
];

export const SHADOWS = ["shadow-sm", "shadow", "shadow-md", "shadow-lg", "shadow-xl", "shadow-2xl"];

/** Lebar layar minimum dalam piksel. */
export const BREAKPOINTS = [
  { name: "sm", tailwind: 640, chakra: 480 },
  { name: "md", tailwind: 768, chakra: 768 },
  { name: "lg", tailwind: 1024, chakra: 1024 },
  { name: "xl", tailwind: 1280, chakra: 1280 },
  { name: "2xl", tailwind: 1536, chakra: 1536 },
];

interface SourcedToken {
  use: string;
  /** Potongan kode di `file` yang memakainya. */
  source: string;
  file: string;
}

/** Urutan tumpukan, dari yang paling belakang. */
export const LAYERS: (SourcedToken & { value: number })[] = [
  { value: 1, source: "z-[1]", use: "Kolom tabel yang menempel saat digeser.", file: "src/components/shared/molecules/UITable/index.tsx" },
  { value: 20, source: "z-20", use: "Dropdown yang ditulis dengan Tailwind, mis. pilihan bahasa.", file: "src/components/shared/molecules/UILanguageSwitcher/index.tsx" },
  { value: 30, source: "z-30", use: "Header.", file: "src/components/layouts/Header/index.tsx" },
  { value: 40, source: "z-40", use: "Sidebar desktop.", file: "src/components/layouts/Sidebar/index.tsx" },
  { value: 50, source: "z-50", use: "Tautan \"Skip to content\".", file: "src/components/layouts/CmsLayout.tsx" },
  { value: 1500, source: "z-[1500]", use: "AppLoadingPage satu layar penuh.", file: "src/components/shared/organisms/AppLoadingPage/index.tsx" },
  { value: 2000, source: "z-[2000]", use: "Garis indikator pindah halaman.", file: "src/components/layouts/RootLayout.tsx" },
];

/** Lapisan Chakra yang dipakai komponen melayang. */
export const CHAKRA_LAYERS = [
  { token: "modal", value: 1400, use: "Tur perkenalan (AppTour)." },
  { token: "popover", value: 1500, use: "Menu, popover, drawer, dan dialog." },
  { token: "tooltip", value: 1800, use: "Tooltip." },
];

export const DURATIONS: (SourcedToken & { value: number })[] = [
  { value: 200, source: "duration-200", use: "Pergantian warna saat disorot kursor.", file: "src/components/layouts/Header/index.tsx" },
  { value: 250, source: "DURATION_MS = 250", use: "Isi halaman memudar saat pindah halaman.", file: "src/hooks/shared/usePageTransition.ts" },
  { value: 300, source: "duration-300", use: "Sidebar menciut dan submenu membuka.", file: "src/components/layouts/Sidebar/index.tsx" },
  { value: 500, source: "DURATION_MS = 500", use: "Tema baru menyebar melingkar.", file: "src/utils/themeTransition.utils.ts" },
];

/** Ukuran kerangka halaman dalam piksel. */
export const LAYOUT_SIZES: (SourcedToken & { value: number })[] = [
  { value: 64, source: "h-16", use: "Tinggi header, ditambah garis bawah 1px.", file: "src/components/layouts/Header/index.tsx" },
  { value: 256, source: "w-64", use: "Lebar sidebar.", file: "src/components/layouts/Sidebar/index.tsx" },
  { value: 69, source: "w-[69px]", use: "Lebar sidebar saat diciutkan.", file: "src/components/layouts/Sidebar/index.tsx" },
  { value: 1024, source: "max-w-5xl", use: "Lebar konten saat Content width = Boxed.", file: "src/components/layouts/CmsLayout.tsx" },
];
