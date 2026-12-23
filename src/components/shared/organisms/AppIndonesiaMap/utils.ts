import type { MapLegendItem } from "@/components/shared/molecules/UIMapLegend";

/** Dari rendah ke tinggi. Di mode gelap urutannya dibalik supaya nilai tinggi tetap menonjol. */
export const MAP_COLORS = {
  light: ["#80B2FF", "#4791FF", "#0F6BFF", "#0047B3", "#002966"],
  dark: ["#1F4A8A", "#1F66CC", "#3385FF", "#80B2FF", "#CCE0FF"],
};
export const EMPTY_COLORS = { light: "#D4D4D8", dark: "#3F3F46" };
export const DEFAULT_HOVER_COLOR = "#F59E0B";

const roundNice = (value: number) => (value === 0 ? 0 : Number(value.toPrecision(2)));

/**
 * Batas antarkelas, dengan jumlah provinsi yang kurang lebih sama di tiap kelas. Dengan begitu satu
 * provinsi yang sangat besar tidak membuat semua provinsi lain berwarna sama.
 */
export const getBreaks = (values: number[], classCount: number) => {
  const sorted = [...values].sort((a, b) => a - b);
  const [min = 0] = sorted;
  const breaks = Array.from({ length: Math.max(classCount - 1, 0) }, (_, index) =>
    roundNice(sorted[Math.floor(((index + 1) * sorted.length) / classCount)] ?? min)
  );
  return [...new Set(breaks)].filter((value) => value > min && value <= (sorted[sorted.length - 1] ?? min));
};

/** Sebar warna ke jumlah kelas yang ada, supaya kelas tertinggi selalu memakai warna terakhir. */
export const pickColors = (colors: string[], classCount: number) =>
  Array.from({ length: classCount }, (_, index) => {
    const position = classCount === 1 ? colors.length - 1 : Math.round((index * (colors.length - 1)) / (classCount - 1));
    return colors[position] ?? "";
  });

export const getClassIndex = (value: number, breaks: number[]) => breaks.filter((limit) => value >= limit).length;

export const getLegendItems = (
  breaks: number[],
  colors: string[],
  format: (value: number) => string
): MapLegendItem[] =>
  colors.map((color, index) => {
    const from = breaks[index - 1];
    const to = breaks[index];
    if (from === undefined) return { color, label: to === undefined ? "Ada data" : `< ${format(to)}` };
    return { color, label: to === undefined ? `≥ ${format(from)}` : `${format(from)} – ${format(to)}` };
  });
