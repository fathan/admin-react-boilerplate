export interface AppChartSeries {
  name: string;
  /** Nilai per label, urutannya mengikuti `labels`. */
  values: number[];
  color?: string;
}

export interface AppChartPieSlice {
  label: string;
  value: number;
  color?: string;
}

interface AppChartBaseProps {
  /** Tinggi grafik dalam pixel (lebar mengikuti kontainer). Default: `280`. */
  height?: number;
  showLegend?: boolean;
  /** Label aksesibilitas untuk SVG. */
  ariaLabel?: string;
  className?: string;
}

export type AppChartProps = AppChartBaseProps &
  (
    | { type: "line" | "bar"; labels: string[]; series: AppChartSeries[] }
    | { type: "pie"; data: AppChartPieSlice[] }
  );
 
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

const WIDTH = 600;
const PAD = { top: 16, right: 16, bottom: 32, left: 48 };
const GRID_STEPS = 4;

/** Batas atas sumbu Y yang "rapi", mis. 873 -> 1000, 42 -> 50. */
export const niceMax = (value: number): number => {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const exponent = Math.pow(10, Math.floor(Math.log10(value)));
  const fraction = value / exponent;
  const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return niceFraction * exponent;
};

const formatTick = (value: number): string =>
  Number.isInteger(value) ? String(value) : value.toFixed(1);

/** Path potongan pie dari sudut awal sampai akhir (radian, mulai dari atas). */
const slicePath = (cx: number, cy: number, r: number, start: number, end: number): string => {
  const x1 = cx + r * Math.cos(start);
  const y1 = cy + r * Math.sin(start);
  const x2 = cx + r * Math.cos(end);
  const y2 = cy + r * Math.sin(end);
  const largeArc = end - start > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
};

/**
 * Organism: grafik line, bar, dan pie dengan SVG murni (tanpa library tambahan).
 * Warna mengikuti `CHART_PALETTE` kecuali di-override per series/slice.
 */
const AppChart = (props: AppChartProps) => {
  const { height = 280, showLegend = true, ariaLabel = "Grafik", className = "" } = props;

  if (props.type === "pie") {
    const slices = props.data
      .filter((slice) => slice.value > 0)
      .map((slice, index) => ({ ...slice, color: slice.color ?? CHART_PALETTE[index % CHART_PALETTE.length] }));
    const total = slices.reduce((sum, slice) => sum + slice.value, 0);

    if (total <= 0) {
      return <p className={`text-sm text-gray-500 ${className}`}>Tidak ada data</p>;
    }

    const cx = WIDTH / 2;
    const cy = height / 2;
    const r = Math.min(WIDTH, height) / 2 - 12;
    let angle = -Math.PI / 2;

    return (
      <div className={`flex flex-col gap-4 ${className}`}>
        <svg viewBox={`0 0 ${WIDTH} ${height}`} width="100%" height={height} role="img" aria-label={ariaLabel}>
          {slices.map((slice) => {
            const fraction = slice.value / total;
            const start = angle;
            const end = angle + fraction * 2 * Math.PI;
            angle = end;
            const title = `${slice.label}: ${slice.value} (${Math.round(fraction * 100)}%)`;

            return fraction >= 0.9999 ? (
              <circle key={slice.label} cx={cx} cy={cy} r={r} fill={slice.color}>
                <title>{title}</title>
              </circle>
            ) : (
              <path key={slice.label} d={slicePath(cx, cy, r, start, end)} fill={slice.color}>
                <title>{title}</title>
              </path>
            );
          })}
        </svg>
        {showLegend && (
          <ul className="flex flex-wrap gap-4 text-sm text-gray-700">
            {slices.map((slice) => (
              <li key={slice.label} className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: slice.color }} />
                {slice.label} ({Math.round((slice.value / total) * 100)}%)
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const { type, labels, series } = props;
  const colored = series.map((s, index) => ({ ...s, color: s.color ?? CHART_PALETTE[index % CHART_PALETTE.length] }));
  const allValues = colored.flatMap((s) => s.values);

  if (labels.length === 0 || colored.length === 0 || allValues.length === 0) {
    return <p className={`text-sm text-gray-500 ${className}`}>Tidak ada data</p>;
  }

  const maxValue = niceMax(Math.max(...allValues, 0));
  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const yFor = (value: number) => PAD.top + innerH * (1 - value / maxValue);
  const n = labels.length;
  const labelEvery = Math.max(1, Math.ceil(n / 8));
  const bandW = innerW / n;

  const xCenter = (index: number) =>
    type === "bar"
      ? PAD.left + bandW * (index + 0.5)
      : PAD.left + (n <= 1 ? innerW / 2 : (innerW * index) / (n - 1));

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <svg viewBox={`0 0 ${WIDTH} ${height}`} width="100%" height={height} role="img" aria-label={ariaLabel}>
        {/* Sumbu Y + grid */}
        {Array.from({ length: GRID_STEPS + 1 }, (_, step) => {
          const value = (maxValue * step) / GRID_STEPS;
          const y = yFor(value);
          return (
            <g key={`grid-${step}`}>
              <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y} y2={y} stroke="#e5e7eb" />
              <text x={PAD.left - 8} y={y} textAnchor="end" dominantBaseline="middle" fontSize="11" fill="#6b7280">
                {formatTick(value)}
              </text>
            </g>
          );
        })}

        {/* Sumbu X */}
        {labels.map((label, index) =>
          index % labelEvery === 0 ? (
            <text key={`x-${index}`} x={xCenter(index)} y={height - 10} textAnchor="middle" fontSize="11" fill="#6b7280">
              {label}
            </text>
          ) : null
        )}

        {type === "line" &&
          colored.map((s) => (
            <g key={s.name}>
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                points={s.values.map((v, i) => `${xCenter(i)},${yFor(v)}`).join(" ")}
              />
              {s.values.map((v, i) => (
                <circle key={i} cx={xCenter(i)} cy={yFor(v)} r="3" fill={s.color}>
                  <title>{`${s.name} — ${labels[i]}: ${v}`}</title>
                </circle>
              ))}
            </g>
          ))}

        {type === "bar" &&
          labels.map((label, i) => {
            const groupW = bandW * 0.7;
            const barW = groupW / colored.length;
            const groupX = PAD.left + bandW * i + (bandW - groupW) / 2;
            return colored.map((s, si) => {
              const v = s.values[i] ?? 0;
              const y = yFor(v);
              return (
                <rect
                  key={`${label}-${s.name}`}
                  x={groupX + barW * si + 1}
                  y={y}
                  width={Math.max(barW - 2, 1)}
                  height={Math.max(PAD.top + innerH - y, 0)}
                  rx="2"
                  fill={s.color}
                >
                  <title>{`${s.name} — ${label}: ${v}`}</title>
                </rect>
              );
            });
          })}
      </svg>

      {showLegend && (
        <ul className="flex flex-wrap gap-4 text-sm text-gray-700">
          {colored.map((s) => (
            <li key={s.name} className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: s.color }} />
              {s.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AppChart;
