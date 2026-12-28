/**
 * Pilihan warna aksen. Skalanya ada di `styles/theme-colors.css`, dan namanya di `appearance.colors.*` (assets/locales),
 * dengan kunci yang sama.
 */
export const THEME_COLORS = [
  "blue",
  "green",
  "purple",
  "orange",
  "pink",
  "black",
  "teal",
  "fuchsia",
  "cocoa",
] as const;

export type ThemeColor = (typeof THEME_COLORS)[number];
