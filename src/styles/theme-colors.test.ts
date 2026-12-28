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
/** Skala `digital-blue` di tailwind.config.js dan nilai cadangan `--sidebar-*`, dipakai tema Blue. */
const DIGITAL_BLUE = new Map<number, Rgb>([
  [100, [229, 240, 255]],
  [300, [102, 163, 255]],
  [400, [51, 133, 255]],
  [500, [0, 102, 255]],
  [600, [0, 82, 204]],
  [700, [0, 61, 153]],
  [900, [0, 20, 51]],
]);

const readScale = (id: string, prefix = "") => {
  const block = css.split(`\n${prefix}[data-theme-color="${id}"] {`)[1]?.split("}")[0] ?? "";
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

/** Hitam punya skala kedua untuk mode gelap. */
const SCALES = THEME_COLORS.map((id) => {
  const light = id === "blue" ? DIGITAL_BLUE : readScale(id);
  return { id, light, dark: id === "black" ? readScale(id, ".dark ") : light };
});

describe.each(SCALES.filter(({ id }) => id !== "blue"))("theme color $id", ({ light: scale, dark }) => {
  const step = (value: number) => scale.get(value)!;

  it("has every step", () => {
    expect([...scale.keys()]).toEqual(STEPS);
    expect([...dark.keys()]).toEqual(STEPS);
  });

  // Pasangan yang dipakai tombol, menu aktif, link, dan badge. 4.5 adalah batas WCAG AA.
  it.each([
    ["white on 500", () => contrast(WHITE, step(500))],
    ["white on 600", () => contrast(WHITE, step(600))],
    ["600 on 50", () => contrast(step(600), step(50))],
    ["700 on 100", () => contrast(step(700), step(100))],
    ["dark: white on 500", () => contrast(WHITE, dark.get(500)!)],
    ["dark: 300 on 500/20", () => contrast(dark.get(300)!, blend(dark.get(500)!, 0.2, DARK_SURFACE))],
    ["dark: 400 on 500/15", () => contrast(dark.get(400)!, blend(dark.get(500)!, 0.15, DARK_SURFACE))],
    ["dark: 300 on 900", () => contrast(dark.get(300)!, dark.get(900)!)],
  ])("keeps text readable: %s", (_, getContrast) => {
    expect(getContrast()).toBeGreaterThanOrEqual(4.5);
  });
});

describe.each(SCALES)("layout in theme color $id", ({ light, dark }) => {
  const step = (value: number) => light.get(value)!;
  const darkStep = (value: number) => dark.get(value)!;
  const page = blend(step(500), PAGE_TINT, WHITE);
  const darken = (surface: Rgb) => blend(darkStep(500), DARK_TINT, surface);
  const onSidebar = (sidebar: Rgb, alpha: number) => contrast(blend(WHITE, alpha, sidebar), sidebar);

  it.each([
    ["page: breadcrumb", () => contrast(FG_MUTED, page)],
    ["light sidebar: current menu", () => contrast(step(600), step(100))],
    ["light sidebar in dark mode: current menu", () => contrast(darkStep(300), blend(darkStep(500), 0.2, DARK_SURFACE))],
    ["dark sidebar style: current menu", () => contrast(step(300), blend(step(400), 0.2, DARK_SURFACE))],
    ["sidebar: menu", () => onSidebar(step(700), 0.85)],
    ["sidebar: group title", () => onSidebar(step(700), 0.75)],
    ["sidebar: current menu", () => contrast(WHITE, blend(WHITE, 0.2, step(700)))],
    ["dark sidebar: menu", () => onSidebar(darkStep(900), 0.85)],
    ["dark sidebar: current menu", () => contrast(WHITE, blend(WHITE, 0.2, darkStep(900)))],
    ["dark page", () => contrast(GRAY_400, darken(DARK_PAGE))],
    ["dark card", () => contrast(GRAY_400, darken(DARK_SURFACE))],
    ["dark hovered row", () => contrast(GRAY_400, darken(DARK_HOVER))],
  ])("keeps text readable: %s", (_, getContrast) => {
    expect(getContrast()).toBeGreaterThanOrEqual(4.5);
  });
});
