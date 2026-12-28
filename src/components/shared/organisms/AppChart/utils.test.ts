import { Chart, DoughnutController } from "chart.js";
import { describe, expect, it, vi } from "vitest";

import { buildChartConfig, CHART_PALETTE, isChartEmpty } from "./utils";

// Label legenda bawaan baru tersedia setelah controller didaftarkan, seperti di `index.tsx`.
Chart.register(DoughnutController);

const LABELS = ["Jan", "Feb"];
const SERIES = [
  { name: "2025", values: [10, 20] },
  { name: "2026", values: [15, 25], color: "#ff0000" },
];

/** Opsi Chart.js bertipe rumit, jadi test membacanya sebagai objek biasa. */
const optionsOf = (...args: Parameters<typeof buildChartConfig>) => buildChartConfig(...args).options as any;

describe("buildChartConfig", () => {
  it("turns each series into a dataset, colored from the palette unless it has its own color", () => {
    const { type, data } = buildChartConfig({ type: "bar", labels: LABELS, series: SERIES }, false);

    expect(type).toBe("bar");
    expect(data.labels).toEqual(LABELS);
    expect(data.datasets).toMatchObject([
      { label: "2025", data: [10, 20], backgroundColor: CHART_PALETTE[0] },
      { label: "2026", data: [15, 25], backgroundColor: "#ff0000" },
    ]);
  });

  it("draws an area as a filled line with a translucent color", () => {
    const { type, data } = buildChartConfig({ type: "area", labels: LABELS, series: [SERIES[1]!] }, false);

    expect(type).toBe("line");
    expect(data.datasets[0]).toMatchObject({ fill: true, backgroundColor: "rgba(255, 0, 0, 0.2)" });
  });

  it("gives every slice its own color", () => {
    const { type, data } = buildChartConfig(
      { type: "doughnut", data: [{ label: "Online", value: 3 }, { label: "Toko", value: 1, color: "#00ff00" }] },
      false
    );

    expect(type).toBe("doughnut");
    expect(data.labels).toEqual(["Online", "Toko"]);
    expect(data.datasets[0]).toMatchObject({ data: [3, 1], backgroundColor: [CHART_PALETTE[0], "#00ff00"] });
  });

  it("mixes chart types per series, with lines in front of bars", () => {
    const { data } = buildChartConfig(
      { type: "bar", labels: LABELS, series: [SERIES[0]!, { ...SERIES[1]!, type: "line" }] },
      false
    );

    const [bar, line] = data.datasets;
    expect(line?.type).toBe("line");
    expect(line!.order!).toBeLessThan(bar!.order!);
  });

  it("stacks both axes and swaps them when horizontal", () => {
    const options = optionsOf({ type: "bar", labels: LABELS, series: SERIES, isStacked: true, isHorizontal: true }, false);

    expect(options.indexAxis).toBe("y");
    expect(options.scales.x.stacked).toBe(true);
    expect(options.scales.y.stacked).toBe(true);
  });

  it("formats values on the value axis and in the tooltip", () => {
    const formatValue = (value: number) => `Rp${value}`;
    const options = optionsOf({ type: "bar", labels: LABELS, series: SERIES, formatValue }, false);

    expect(options.scales.y.ticks.callback(10)).toBe("Rp10");
    expect(options.scales.x.ticks.callback).toBeUndefined();
    expect(options.plugins.tooltip.callbacks.label({ dataset: { label: "2025" }, raw: 20 })).toBe("2025: Rp20");
  });

  it("formats the horizontal axis instead when horizontal", () => {
    const options = optionsOf(
      { type: "bar", labels: LABELS, series: SERIES, isHorizontal: true, formatValue: (value) => `Rp${value}` },
      false
    );

    expect(options.scales.x.ticks.callback(10)).toBe("Rp10");
    expect(options.scales.y.ticks.callback).toBeUndefined();
  });

  it("shows the share of a slice in its tooltip", () => {
    const options = optionsOf({ type: "pie", data: [{ label: "Online", value: 3 }, { label: "Toko", value: 1 }] }, false);

    expect(options.plugins.tooltip.callbacks.label({ label: "Online", raw: 3, dataset: {} })).toBe("Online: 3 (75%)");
  });

  it("shows the share of each slice in the legend of pie and doughnut only", () => {
    const data = [{ label: "Online", value: 3 }, { label: "Toko", value: 1 }];
    const legendTexts = (type: "pie" | "doughnut" | "polarArea") => {
      const { data: chartData, options } = buildChartConfig({ type, data }, false);
      const chart = {
        data: chartData,
        legend: { options: { labels: {} } },
        getDatasetMeta: () => ({ controller: { getStyle: () => ({}) } }),
        getDataVisibility: () => true,
      };
      const labels = options.plugins?.legend?.labels?.generateLabels?.(chart as never);
      return labels?.map((label) => label.text);
    };

    expect(legendTexts("pie")).toEqual(["Online (75%)", "Toko (25%)"]);
    expect(legendTexts("doughnut")).toEqual(["Online (75%)", "Toko (25%)"]);
    // Tanpa penggantian, Chart.js memakai labelnya sendiri
    expect(legendTexts("polarArea")).toBeUndefined();
  });

  it("uses different text colors in dark mode", () => {
    const props = { type: "bar" as const, labels: LABELS, series: SERIES };

    expect(optionsOf(props, true).scales.x.ticks.color).not.toBe(optionsOf(props, false).scales.x.ticks.color);
  });

  it("lets options override single settings without losing the rest", () => {
    const options = optionsOf(
      { type: "bar", labels: LABELS, series: SERIES, options: { plugins: { legend: { position: "right" } } } },
      false
    );

    expect(options.plugins.legend.position).toBe("right");
    expect(options.plugins.legend.display).toBe(true);
  });

  it("reports the clicked point", () => {
    const onPointClick = vi.fn();
    const options = optionsOf({ type: "bar", labels: LABELS, series: SERIES, onPointClick }, false);

    options.onClick({}, [], { getElementsAtEventForMode: () => [{ datasetIndex: 1, index: 0 }] });
    expect(onPointClick).toHaveBeenCalledWith({ label: "Jan", seriesName: "2026", value: 15 });

    onPointClick.mockClear();
    options.onClick({}, [], { getElementsAtEventForMode: () => [] });
    expect(onPointClick).not.toHaveBeenCalled();
  });
});

describe("isChartEmpty", () => {
  it("is true without labels, values, or a positive slice", () => {
    expect(isChartEmpty({ type: "line", labels: [], series: SERIES })).toBe(true);
    expect(isChartEmpty({ type: "line", labels: LABELS, series: [{ name: "A", values: [] }] })).toBe(true);
    expect(isChartEmpty({ type: "pie", data: [{ label: "A", value: 0 }] })).toBe(true);
    expect(isChartEmpty({ type: "line", labels: LABELS, series: SERIES })).toBe(false);
    expect(isChartEmpty({ type: "pie", data: [{ label: "A", value: 1 }] })).toBe(false);
  });
});

describe("comparison line", () => {
  it("is dashed and not filled inside an area chart", () => {
    const { data } = buildChartConfig(
      {
        type: "area",
        labels: ["Sen"],
        series: [
          { name: "Ini", values: [1] },
          { name: "Lalu", values: [2], type: "line", isDashed: true },
        ],
      },
      false
    );

    expect(data.datasets[0]).toMatchObject({ fill: true });
    expect(data.datasets[0]).not.toHaveProperty("borderDash");
    expect(data.datasets[1]).toMatchObject({ fill: false, borderDash: [6, 4] });
  });
});
