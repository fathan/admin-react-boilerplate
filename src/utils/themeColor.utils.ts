// Dipakai juga oleh tailwind.config.js, jadi jangan mengimpor lewat alias `@/`.

/** `"#3b82f6"` menjadi `"59 130 246"`. */
const hexToChannels = (hex: string) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(" ");

/** Warna `--primary-<step>` milik tema aktif, atau `fallback` (hex 6 digit) saat temanya bawaan. */
export const primaryColor = (step: string | number, fallback: string, alpha?: string) =>
  `rgb(var(--primary-${step}, ${hexToChannels(fallback)})${alpha ? ` / ${alpha}` : ""})`;
