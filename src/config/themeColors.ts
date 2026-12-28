/**
 * Pilihan warna tema. Skalanya ada di `styles/theme-colors.css`, dengan `id` yang sama.
 * `default` adalah tampilan putih dengan aksen biru; pilihan lain juga mewarnai sidebar dan halaman.
 * Selain Default dan Blue, semuanya terinspirasi warna utama WGSN x Coloro 2026: Transformative Teal, Electric Fuchsia,
 * Fresh Purple, Green Glow, dan Cocoa Powder.
 */
export const THEME_COLORS = [
  { id: "default", label: "Default" },
  { id: "blue", label: "Blue" },
  { id: "teal", label: "Teal" },
  { id: "fuchsia", label: "Fuchsia" },
  { id: "purple", label: "Purple" },
  { id: "green", label: "Green" },
  { id: "cocoa", label: "Cocoa" },
] as const;

export type ThemeColor = (typeof THEME_COLORS)[number]["id"];

export const DEFAULT_THEME_COLOR: ThemeColor = "default";

export const isThemeColor = (value: unknown): value is ThemeColor =>
  THEME_COLORS.some((color) => color.id === value);
