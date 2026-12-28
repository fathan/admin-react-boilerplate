const toHexPair = (channel: number) => Math.round(channel).toString(16).padStart(2, "0");

/**
 * Warna dari `getComputedStyle` menjadi teks yang mudah disalin, mis. `"#0066ff"` atau `"#ffffff 10%"`. Browser menulis
 * hasil `color-mix` sebagai `color(srgb 0.1 0.2 0.3)`, dengan rentang 0 sampai 1.
 */
export const formatCssColor = (value: string): string => {
  const isSrgb = value.startsWith("color(srgb ");
  if (!isSrgb && !value.startsWith("rgb")) return value;

  const numbers = value.slice(value.indexOf(isSrgb ? "srgb" : "(") + (isSrgb ? 4 : 1)).match(/[\d.]+(e-?\d+)?/g) ?? [];
  const [r = 0, g = 0, b = 0, alpha = 1] = numbers.map(Number);
  const hex = `#${[r, g, b].map((channel) => toHexPair(isSrgb ? channel * 255 : channel)).join("")}`;
  return alpha === 1 ? hex : `${hex} ${Math.round(alpha * 100)}%`;
};
