import type { ReactNode } from "react";

export interface MapTooltipDetail {
  label: string;
  value: string;
}

export interface UIMapTooltipProps {
  title: string;
  /** Nilai utama yang sudah diformat. */
  value?: string;
  valueLabel?: string;
  /** Warna wilayahnya di peta. */
  color?: string;
  details?: MapTooltipDetail[];
  /** Menggantikan seluruh isi. */
  children?: ReactNode;
  /** Letak dalam piksel, dari kiri atas peta. */
  x: number;
  y: number;
  /** Ukuran peta, supaya kotaknya tidak keluar dari tepi. */
  mapWidth: number;
  mapHeight: number;
}

const GAP = 14;

/** Molecule: keterangan wilayah yang mengikuti kursor. Letakkan di dalam wadah `relative`. */
const UIMapTooltip = ({
  title,
  value,
  valueLabel,
  color,
  details = [],
  children,
  x,
  y,
  mapWidth,
  mapHeight,
}: UIMapTooltipProps) => {
  const isAbove = y > mapHeight / 2;
  // Makin ke kanan kursornya, makin ke kiri kotaknya
  const shift = mapWidth > 0 ? Math.min(Math.max(x / mapWidth, 0), 1) * 100 : 50;

  return (
    <div
      // Isinya sudah ada di nama wilayah untuk pembaca layar
      aria-hidden="true"
      data-map-tooltip
      className="pointer-events-none absolute z-10 w-max min-w-40 max-w-64 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 shadow-lg dark:border-white/15 dark:bg-dark-raised dark:text-gray-300"
      style={{
        left: x,
        top: y + (isAbove ? -GAP : GAP),
        transform: `translate(-${shift}%, ${isAbove ? "-100%" : "0"})`,
      }}
    >
      {children ?? (
        <>
          <p className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-white">
            {color && <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: color }} />}
            {title}
          </p>
          {value !== undefined && (
            <p className="mt-1">
              <span className="text-base font-semibold tabular-nums text-gray-900 dark:text-white">{value}</span>
              {valueLabel && <span className="ml-1.5">{valueLabel}</span>}
            </p>
          )}
          {details.length > 0 && (
            <dl className="mt-1.5 flex flex-col gap-1 border-t border-gray-200 pt-1.5 dark:border-white/10">
              {details.map((detail) => (
                <div key={detail.label} className="flex justify-between gap-4">
                  <dt>{detail.label}</dt>
                  <dd className="m-0 font-medium tabular-nums text-gray-900 dark:text-white">{detail.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </>
      )}
    </div>
  );
};

export default UIMapTooltip;
