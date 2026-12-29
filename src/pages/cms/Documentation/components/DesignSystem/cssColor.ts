const toHexPair = (channel: number) => Math.round(channel).toString(16).padStart(2, "0");

/** Merah, hijau, biru (0 sampai 255), dan opasitas (0 sampai 1). */
export type Rgba = [r: number, g: number, b: number, alpha: number];

/**
 * Warna dari `getComputedStyle` menjadi angka. Browser menulis hasil `color-mix` sebagai `color(srgb 0.1 0.2 0.3)`,
 * dengan rentang 0 sampai 1. Bentuk lain, mis. `oklch(...)`, menjadi `null`.
 */
export const parseCssColor = (value: string): Rgba | null => {
  const isSrgb = value.startsWith("color(srgb ");
  if (!isSrgb && !value.startsWith("rgb")) return null;

  const numbers = value.slice(value.indexOf(isSrgb ? "srgb" : "(") + (isSrgb ? 4 : 1)).match(/[\d.]+(e-?\d+)?/g) ?? [];
  const [r = 0, g = 0, b = 0, alpha = 1] = numbers.map(Number);
  const scale = isSrgb ? 255 : 1;
  return [r * scale, g * scale, b * scale, alpha];
};

/** Warna dari `getComputedStyle` menjadi teks yang mudah disalin, mis. `"#0066ff"` atau `"#ffffff 10%"`. */
export const formatCssColor = (value: string): string => {
  const color = parseCssColor(value);
  if (!color) return value;

  const [r, g, b, alpha] = color;
  const hex = `#${[r, g, b].map(toHexPair).join("")}`;
  return alpha === 1 ? hex : `${hex} ${Math.round(alpha * 100)}%`;
};
