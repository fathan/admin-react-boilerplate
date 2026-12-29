import { parseCssColor, type Rgba } from "./cssColor";

const WHITE: Rgba = [255, 255, 255, 1];

const luminance = (color: Rgba) => {
  const [r, g, b] = color.slice(0, 3).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Rasio kontras WCAG, dari 1 (sama) sampai 21 (hitam di atas putih). Kedua warna harus solid. */
export const getContrast = (a: Rgba, b: Rgba) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (light + 0.05) / (dark + 0.05);
};

/** Warna yang terlihat saat `color` yang tembus pandang diletakkan di atas `base`. */
export const blend = ([r, g, b, alpha]: Rgba, base: Rgba): Rgba => {
  const mix = (value: number, below: number) => value * alpha + below * (1 - alpha);
  return [mix(r, base[0]), mix(g, base[1]), mix(b, base[2]), 1];
};

/** Kontras warna teks elemen ini dengan latar di belakangnya. Latar tembus pandang digabung dengan latar induknya. */
export const measureContrast = (element: HTMLElement): number | null => {
  const layers: Rgba[] = [];
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    const layer = parseCssColor(getComputedStyle(node).backgroundColor);
    if (layer && layer[3] > 0) layers.push(layer);
    if (layer?.[3] === 1) break;
  }

  const background = layers.reduceRight((base, layer) => blend(layer, base), WHITE);
  const text = parseCssColor(getComputedStyle(element).color);
  return text && getContrast(blend(text, background), background);
};
