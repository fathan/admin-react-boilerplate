import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { THEME_COLORS } from "@/config/themeColors";

// Bukan `?raw`: Vitest mengosongkan isi file CSS yang diimpor.
const css = readFileSync("src/styles/theme-colors.css", "utf8").replace(/\r\n/g, "\n");

type Rgb = [number, number, number];

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const WHITE: Rgb = [255, 255, 255];
/** Permukaan gelap sebelum diberi rona. */
const DARK_SURFACE: Rgb = [23, 22, 19];
const DARK_PAGE: Rgb = [14, 13, 11];
const DARK_HOVER: Rgb = [43, 42, 36];
const GRAY_400: Rgb = [156, 163, 175];
/** Chakra `fg.muted` di mode terang, dipakai breadcrumb dan deskripsi halaman. */
const FG_MUTED: Rgb = [82, 82, 91];
/** Skala `digital-blue` di tailwind.config.js, dipakai tema Blue. */
const DIGITAL_BLUE = new Map<number, Rgb>([
  [500, [0, 102, 255]],
  [700, [0, 61, 153]],
  [900, [0, 20, 51]],
]);

const readScale = (id: string) => {
  const block = css.split(`\n[data-theme-color="${id}"] {`)[1]?.split("}")[0] ?? "";
  return new Map(
    [...block.matchAll(/--primary-(\d+): (\d+) (\d+) (\d+);/g)].map(([, step, r, g, b]) => [
      Number(step),
      [Number(r), Number(g), Number(b)] as Rgb,
    ])
  );
};

const luminance = (color: Rgb) => {
  const [r, g, b] = color.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: Rgb, b: Rgb) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (light + 0.05) / (dark + 0.05);
};

/** Persentase rona di tema berwarna, dibaca dari CSS supaya ikut teruji saat diubah. */
const readPercent = (pattern: RegExp) => Number(css.match(pattern)?.[1]) / 100;
const PAGE_TINT = readPercent(/--cms-page: color-mix\(in srgb, var\(--theme-tint\) (\d+)%/);
const DARK_TINT = readPercent(/--dark-tint: (\d+)%/);

const blend = (color: Rgb, alpha: number, base: Rgb) =>
  color.map((value, i) => value * alpha + base[i]! * (1 - alpha)) as Rgb;

const COLORED = THEME_COLORS.filter(({ id }) => id !== "default");

describe.each(COLORED.filter(({ id }) => id !== "blue"))("theme color $id", ({ id }) => {
  const scale = readScale(id);
  const step = (value: number) => scale.get(value)!;

  it("has every step", () => {
    expect([...scale.keys()]).toEqual(STEPS);
  });

  // Pasangan yang dipakai tombol, menu aktif, link, dan badge. 4.5 adalah batas WCAG AA.
  it.each([
    ["white on 500", () => contrast(WHITE, step(500))],
    ["white on 600", () => contrast(WHITE, step(600))],
    ["600 on 50", () => contrast(step(600), step(50))],
    ["700 on 100", () => contrast(step(700), step(100))],
    ["dark: 300 on 500/20", () => contrast(step(300), blend(step(500), 0.2, DARK_SURFACE))],
    ["dark: 400 on 500/15", () => contrast(step(400), blend(step(500), 0.15, DARK_SURFACE))],
    ["dark: 300 on 900", () => contrast(step(300), step(900))],
  ])("keeps text readable: %s", (_, getContrast) => {
    expect(getContrast()).toBeGreaterThanOrEqual(4.5);
  });
});

describe.each(COLORED)("layout in theme color $id", ({ id }) => {
  const scale = id === "blue" ? DIGITAL_BLUE : readScale(id);
  const step = (value: number) => scale.get(value)!;
  const page = blend(step(500), PAGE_TINT, WHITE);
  const darken = (surface: Rgb) => blend(step(500), DARK_TINT, surface);
  const onSidebar = (sidebar: Rgb, alpha: number) => contrast(blend(WHITE, alpha, sidebar), sidebar);

  it.each([
    ["page: breadcrumb", () => contrast(FG_MUTED, page)],
    ["sidebar: menu", () => onSidebar(step(700), 0.85)],
    ["sidebar: group title", () => onSidebar(step(700), 0.75)],
    ["sidebar: current menu", () => contrast(WHITE, blend(WHITE, 0.2, step(700)))],
    ["dark sidebar: menu", () => onSidebar(step(900), 0.85)],
    ["dark sidebar: current menu", () => contrast(WHITE, blend(WHITE, 0.2, step(900)))],
    ["dark page", () => contrast(GRAY_400, darken(DARK_PAGE))],
    ["dark card", () => contrast(GRAY_400, darken(DARK_SURFACE))],
    ["dark hovered row", () => contrast(GRAY_400, darken(DARK_HOVER))],
  ])("keeps text readable: %s", (_, getContrast) => {
    expect(getContrast()).toBeGreaterThanOrEqual(4.5);
  });
});
