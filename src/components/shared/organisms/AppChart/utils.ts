import {
  Chart,
  type ActiveElement,
  type ChartData,
  type ChartEvent,
  type ChartOptions,
  type ChartType,
  type TooltipItem,
} from "chart.js";
import { color as toColor, merge } from "chart.js/helpers";

/** Palet warna default; seragam dengan warna tema Tailwind yang dipakai di proyek. */
export const CHART_PALETTE = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#64748b",
];

export interface AppChartSeries {
  name: string;
  /** Nilai per label, urutannya mengikuti `labels`. */
  values: number[];
  color?: string;
  /** Jenis khusus untuk series ini, mis. garis target di atas grafik batang. */
  type?: "line" | "bar";
  /** Garis putus-putus, mis. untuk target atau periode pembanding. Default: `false`. */
  isDashed?: boolean;
}

export interface AppChartPieSlice {
  label: string;
  value: number;
  color?: string;
}

export interface AppChartPoint {
  label: string;
  /** Kosong untuk `pie`, `doughnut`, dan `polarArea`. */
  seriesName?: string;
  value: number;
}

interface ChartBaseProps {
  /** Tampilkan legenda. Default: `true`. */
  showLegend?: boolean;
  /** Default: `"bottom"`. */
  legendPosition?: "top" | "right" | "bottom" | "left";
  /** Tampilkan garis bantu. Default: `true`. */
  showGrid?: boolean;
  /** Judul di atas grafik. */
  title?: string;
  /** Format angka di sumbu dan tooltip, mis. ke Rupiah. */
  formatValue?: (value: number) => string;
  onPointClick?: (point: AppChartPoint) => void;
  /** Opsi asli Chart.js. Digabung dengan opsi bawaan dan menimpa yang sama. */
  options?: ChartOptions;
}

export type AppChartConfigProps = ChartBaseProps &
  (
    | {
        type: "line" | "area" | "bar" | "radar";
        labels: string[];
        series: AppChartSeries[];
        /** Tumpuk semua series. Tidak berlaku untuk `radar`. Default: `false`. */
        isStacked?: boolean;
        /** Batang mendatar. Default: `false`. */
        isHorizontal?: boolean;
        /** Garis melengkung. Default: `false`. */
        isSmooth?: boolean;
      }
    | { type: "pie" | "doughnut" | "polarArea"; data: AppChartPieSlice[] }
  );

export interface AppChartConfig {
  type: ChartType;
  data: ChartData;
  options: ChartOptions;
}

const paletteColor = (index: number) => CHART_PALETTE[index % CHART_PALETTE.length]!;
const translucent = (value: string) => toColor(value).alpha(0.2).rgbString();

export const isChartEmpty = (props: AppChartConfigProps): boolean =>
  "data" in props
    ? !props.data.some((slice) => slice.value > 0)
    : props.labels.length === 0 || !props.series.some((series) => series.values.length > 0);

const buildData = (props: AppChartConfigProps): ChartData => {
  if ("data" in props) {
    const colors = props.data.map((slice, index) => slice.color ?? paletteColor(index));
    return {
      labels: props.data.map((slice) => slice.label),
      datasets: [
        {
          data: props.data.map((slice) => slice.value),
          backgroundColor: props.type === "polarArea" ? colors.map(translucent) : colors,
          borderColor: colors,
          borderWidth: props.type === "polarArea" ? 2 : 0,
        },
      ],
    };
  }

  const { type, labels, series, isSmooth } = props;
  return {
    labels,
    datasets: series.map((item, index) => {
      const color = item.color ?? paletteColor(index);
      // Series dengan jenis sendiri, mis. garis pembanding di grafik area, tidak diarsir
      const isFilled = !item.type && (type === "area" || type === "radar");
      return {
        ...(item.type && { type: item.type }),
        label: item.name,
        data: item.values,
        borderColor: color,
        backgroundColor: isFilled ? translucent(color) : color,
        // Garis digambar di depan batang
        order: (item.type ?? type) === "bar" ? 1 : 0,
        ...((item.type ?? type) === "bar"
          ? { borderRadius: 4 }
          : { borderWidth: 2, fill: isFilled, tension: isSmooth ? 0.4 : 0, ...(item.isDashed && { borderDash: [6, 4] }) }),
      };
    }),
  };
};

const buildScales = (props: AppChartConfigProps, textColor: string, gridColor: string): ChartOptions["scales"] => {
  const { type, showGrid = true, formatValue } = props;
  if (type === "pie" || type === "doughnut") return undefined;

  const grid = { color: gridColor, display: showGrid };
  const valueTicks = {
    color: textColor,
    ...(formatValue && { callback: (value: string | number) => formatValue(Number(value)) }),
  };

  if (type === "radar" || type === "polarArea") {
    return {
      r: {
        beginAtZero: true,
        grid,
        angleLines: grid,
        pointLabels: { color: textColor },
        ticks: { ...valueTicks, backdropColor: "transparent" },
      },
    };
  }

  const isHorizontal = "isHorizontal" in props && props.isHorizontal;
  const stacked = "isStacked" in props && props.isStacked;
  const categoryAxis = { stacked, grid: { display: false }, ticks: { color: textColor } };
  const valueAxis = { stacked, beginAtZero: true, grid, border: { display: false }, ticks: valueTicks };
  return isHorizontal ? { x: valueAxis, y: categoryAxis } : { x: categoryAxis, y: valueAxis };
};

/** Mengubah props `AppChart` menjadi konfigurasi Chart.js. */
export const buildChartConfig = (props: AppChartConfigProps, isDark: boolean): AppChartConfig => {
  const { type, showLegend = true, legendPosition = "bottom", title, formatValue = String, onPointClick } = props;
  const textColor = isDark ? "#a1a1aa" : "#52525b";
  const gridColor = isDark ? "#3f3f46" : "#e4e4e7";
  const data = buildData(props);
  const isShare = type === "pie" || type === "doughnut";
  const isCartesian = type === "line" || type === "area" || type === "bar";
  const total = "data" in props ? props.data.reduce((sum, slice) => sum + slice.value, 0) : 0;
  const formatShare = (value: number) => `(${Math.round((value / total) * 100)}%)`;

  const defaults: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "isHorizontal" in props && props.isHorizontal ? "y" : "x",
    // Tooltip menampilkan semua series di label yang sama
    ...(isCartesian && { interaction: { mode: "index", intersect: false } }),
    scales: buildScales(props, textColor, gridColor),
    plugins: {
      legend: {
        display: showLegend,
        position: legendPosition,
        labels: {
          color: textColor,
          usePointStyle: true,
          boxHeight: 8,
          ...(isShare && {
            generateLabels: (chart: Chart) =>
              Chart.overrides.doughnut.plugins.legend.labels.generateLabels(chart).map((item, index) => ({
                ...item,
                text: `${item.text} ${formatShare(Number(data.datasets[0]?.data[index]))}`,
              })),
          }),
        },
      },
      title: { display: !!title, text: title, color: textColor },
      tooltip: {
        callbacks: {
          label: ({ dataset, label, raw }: TooltipItem<ChartType>) => {
            const value = Number(raw);
            const text = `${dataset.label ?? label}: ${formatValue(value)}`;
            return isShare ? `${text} ${formatShare(value)}` : text;
          },
        },
      },
    },
    ...(onPointClick && {
      onClick: (event: ChartEvent, _elements: ActiveElement[], chart: Chart) => {
        const [point] = chart.getElementsAtEventForMode(event as unknown as Event, "nearest", { intersect: true }, false);
        const dataset = point && data.datasets[point.datasetIndex];
        if (!dataset) return;
        onPointClick({
          label: String(data.labels?.[point.index]),
          seriesName: dataset.label,
          value: Number(dataset.data[point.index]),
        });
      },
    }),
  };

  return {
    type: type === "area" ? "line" : type,
    data,
    options: merge({}, [defaults, props.options ?? {}]) as ChartOptions,
  };
};
