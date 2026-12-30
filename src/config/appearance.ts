import { THEME_COLORS, type ThemeColor } from "./themeColors";

export const COLOR_MODES = ["light", "dark", "system"] as const;

/** `topbar` memindahkan menu ke atas halaman, jadi konten memakai seluruh lebar layar. */
export const MENU_LAYOUTS = ["sidebar", "topbar"] as const;

/** `brand` mewarnai sidebar dengan warna aksen, dan memberi rona yang sama pada halaman. */
export const SIDEBAR_STYLES = ["light", "dark", "brand"] as const;
export const CONTENT_WIDTHS = ["fluid", "boxed"] as const;
export const DIRECTIONS = ["ltr", "rtl"] as const;

export type MenuLayout = (typeof MENU_LAYOUTS)[number];
export type SidebarStyle = (typeof SIDEBAR_STYLES)[number];
export type ContentWidth = (typeof CONTENT_WIDTHS)[number];
export type Direction = (typeof DIRECTIONS)[number];

/** Pengaturan tampilan yang disimpan `useAppStore`. Mode terang/gelap disimpan sendiri oleh next-themes. */
export interface Appearance {
  themeColor: ThemeColor;
  menuLayout: MenuLayout;
  /** Berlaku juga untuk top bar. */
  sidebarStyle: SidebarStyle;
  isSidebarCollapsed: boolean;
  contentWidth: ContentWidth;
  direction: Direction;
}

export const DEFAULT_COLOR_MODE = "system";

export const DEFAULT_APPEARANCE: Appearance = {
  themeColor: "blue",
  menuLayout: "sidebar",
  sidebarStyle: "light",
  isSidebarCollapsed: false,
  contentWidth: "fluid",
  direction: "ltr",
};

const pick = <T>(options: readonly T[], value: unknown, fallback: T) =>
  options.includes(value as T) ? (value as T) : fallback;

/** Ganti nilai yang tidak dikenal dengan bawaannya, mis. setelah satu pilihan dihapus dari daftar. */
export const sanitizeAppearance = (saved: Partial<Record<keyof Appearance, unknown>>): Appearance => ({
  themeColor: pick(THEME_COLORS, saved.themeColor, DEFAULT_APPEARANCE.themeColor),
  menuLayout: pick(MENU_LAYOUTS, saved.menuLayout, DEFAULT_APPEARANCE.menuLayout),
  sidebarStyle: pick(SIDEBAR_STYLES, saved.sidebarStyle, DEFAULT_APPEARANCE.sidebarStyle),
  isSidebarCollapsed: saved.isSidebarCollapsed === true,
  contentWidth: pick(CONTENT_WIDTHS, saved.contentWidth, DEFAULT_APPEARANCE.contentWidth),
  direction: pick(DIRECTIONS, saved.direction, DEFAULT_APPEARANCE.direction),
});

/** Kombinasi siap pakai. Nama tiap preset ada di `appearance.presets.*` (assets/locales). */
export const THEME_PRESETS = [
  { id: "classic", colorMode: "light", themeColor: "blue", sidebarStyle: "light" },
  { id: "forest", colorMode: "light", themeColor: "green", sidebarStyle: "brand" },
  { id: "sunset", colorMode: "light", themeColor: "orange", sidebarStyle: "dark" },
  { id: "midnight", colorMode: "dark", themeColor: "purple", sidebarStyle: "dark" },
  { id: "ocean", colorMode: "dark", themeColor: "teal", sidebarStyle: "brand" },
  { id: "mono", colorMode: "dark", themeColor: "black", sidebarStyle: "light" },
] as const satisfies readonly ({ id: string; colorMode: "light" | "dark" } & Pick<
  Appearance,
  "themeColor" | "sidebarStyle"
>)[];

export type ThemePreset = (typeof THEME_PRESETS)[number];
