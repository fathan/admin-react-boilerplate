import type { ReactNode } from "react";

import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import BaseTableEmptyState from "@/components/shared/atoms/BaseTableEmptyState";
import UIErrorState from "@/components/shared/molecules/UIErrorState";

export type TableRowTone = "info" | "success" | "warning" | "danger";

export interface UITableColumn<TData> {
  /** Nama field pada data. Untuk kolom tanpa field, mis. tombol aksi, isi nama unik dan `cell`. */
  key: string;
  header: ReactNode;
  /** Isi sel. Default: nilai `row[key]`, atau `"-"` jika kosong. */
  cell?: (row: TData, index: number) => ReactNode;
  /** Isi baris ringkasan di bawah tabel, mis. total. */
  footer?: ReactNode | ((rows: TData[]) => ReactNode);
  /** Pakai `"right"` untuk angka supaya mudah dibandingkan. Default: `"left"`. */
  align?: "left" | "center" | "right";
  /** Lebar kolom, mis. `120` atau `"30%"`. */
  width?: number | string;
  /** Sembunyikan kolom di layar yang lebih sempit dari ukuran ini. */
  hideBelow?: "sm" | "md" | "lg";
  /** Izinkan teks panjang turun ke baris berikutnya. Default: `false`. */
  isWrapped?: boolean;
}

export interface UITableProps<TData extends object> {
  columns: UITableColumn<TData>[];
  data: TData[];
  /** Field yang nilainya unik di setiap baris, atau fungsi yang mengembalikannya. */
  rowKey: keyof TData | ((row: TData) => string | number);
  /** Judul tabel. Selalu dibacakan pembaca layar. */
  caption: string;
  /** Sembunyikan judul secara visual, mis. karena sudah ada judul di atasnya. */
  isCaptionHidden?: boolean;
  /** Kerapatan baris. Default: `"md"`. */
  size?: "sm" | "md" | "lg";
  isStriped?: boolean;
  isHoverable?: boolean;
  hasColumnBorder?: boolean;
  /** Batas tinggi. Isi tabel digulir dan judul kolom tetap terlihat. */
  maxHeight?: number | string;
  /** Kolom pertama tetap terlihat saat tabel digulir ke samping. */
  isFirstColumnSticky?: boolean;
  /** Warna latar baris untuk menandai kondisi tertentu. Sertakan juga keterangannya sebagai teks. */
  getRowTone?: (row: TData) => TableRowTone | undefined;
  /** Kelompokkan baris yang nilainya sama. Urutan kelompok mengikuti kemunculannya di data. */
  groupBy?: (row: TData) => string;
  isLoading?: boolean;
  /** Jumlah baris skeleton. Default: `5`. */
  loadingRows?: number;
  /** Error dari query. Tampil sebagai pesan gagal, bukan data kosong. */
  error?: unknown;
  onRetry?: () => void;
  /** Isi saat data kosong. Default: `"Belum ada data"`. */
  emptyState?: ReactNode;
  className?: string;
}

const CELL_SIZE = { sm: "px-3 py-1.5 text-xs", md: "px-3 py-3 text-sm", lg: "px-4 py-4 text-base" };
const ALIGN = { left: "text-left", center: "text-center", right: "text-right tabular-nums" };
const HIDE_BELOW = { sm: "hidden sm:table-cell", md: "hidden md:table-cell", lg: "hidden lg:table-cell" };

// Warnanya solid, karena sel yang menempel mewarisinya dan sel lain lewat di baliknya.
const SURFACE = "bg-white dark:bg-dark-surface";
const STRIPE = "bg-[#f7f8f9] dark:bg-dark-subtle";
const HOVER = "hover:bg-[var(--row-hover)] dark:hover:bg-dark-hover";
const TONE: Record<TableRowTone, string> = {
  info: "bg-blue-50 dark:bg-[#111d33]",
  success: "bg-green-50 dark:bg-[#10261a]",
  warning: "bg-yellow-50 dark:bg-[#2c2410]",
  danger: "bg-red-50 dark:bg-[#331616]",
};
const LINE = "border-gray-200 dark:border-white/10";

const getDefaultCell = (row: object, key: string): ReactNode => {
  const value = (row as Record<string, unknown>)[key];
  return value === null || value === undefined || value === "" ? "-" : String(value);
};

const groupRows = <TData,>(rows: TData[], groupBy: (row: TData) => string) => {
  const groups = new Map<string, TData[]>();
  rows.forEach((row) => {
    const name = groupBy(row);
    groups.set(name, [...(groups.get(name) ?? []), row]);
  });
  return [...groups].map(([name, items]) => ({ name, items }));
};

/**
 * Molecule: tabel sederhana untuk menampilkan data yang sudah siap. Jika butuh pencarian, urutan,
 * filter, paginasi, atau centang baris, pakai `AppDataTable`.
 */
function UITable<TData extends object>({
  columns,
  data,
  rowKey,
  caption,
  isCaptionHidden = false,
  size = "md",
  isStriped = false,
  isHoverable = false,
  hasColumnBorder = false,
  maxHeight,
  isFirstColumnSticky = false,
  getRowTone,
  groupBy,
  isLoading = false,
  loadingRows = 5,
  error,
  onRetry,
  emptyState,
  className = "",
}: UITableProps<TData>) {
  const hasRows = !isLoading && !error && data.length > 0;
  const hasFooter = hasRows && columns.some((column) => column.footer !== undefined);

  const getCellClass = (column: UITableColumn<TData>, columnIndex: number) =>
    [
      CELL_SIZE[size],
      ALIGN[column.align ?? "left"],
      column.hideBelow ? HIDE_BELOW[column.hideBelow] : "",
      column.isWrapped ? "min-w-48" : "whitespace-nowrap",
      hasColumnBorder && columnIndex < columns.length - 1 ? `border-r ${LINE}` : "",
      isFirstColumnSticky && columnIndex === 0 ? "sticky left-0 z-[1] bg-inherit" : "",
    ].join(" ");

  const renderRow = (row: TData, index: number) => {
    const tone = getRowTone?.(row);
    const background = tone ? TONE[tone] : isStriped && index % 2 === 1 ? STRIPE : SURFACE;
    const key = typeof rowKey === "function" ? rowKey(row) : String(row[rowKey]);

    return (
      <tr key={key} className={`${background} ${isHoverable && !tone ? HOVER : ""} transition-colors`}>
        {columns.map((column, columnIndex) => (
          <td
            key={column.key}
            className={`${getCellClass(column, columnIndex)} border-b ${LINE} text-gray-700 dark:text-gray-200`}
          >
            {column.cell ? column.cell(row, index) : getDefaultCell(row, column.key)}
          </td>
        ))}
      </tr>
    );
  };

  const renderBody = () => {
    if (isLoading) {
      return (
        <tbody aria-hidden="true">
          {Array.from({ length: loadingRows }, (_, index) => (
            <tr key={index} className={SURFACE}>
              {columns.map((column, columnIndex) => (
                <td key={column.key} className={`${getCellClass(column, columnIndex)} border-b ${LINE}`}>
                  <BaseSkeleton variant="rect" height={4} width={(index + columnIndex) % 2 ? "60%" : "80%"} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      );
    }

    if (!hasRows) {
      return (
        <tbody>
          <BaseTableEmptyState
            colSpan={columns.length}
            custom={
              error ? <UIErrorState error={error} onRetry={onRetry} /> : emptyState ?? <BaseEmptyData title="Belum ada data" />
            }
          />
        </tbody>
      );
    }

    if (!groupBy) return <tbody>{data.map(renderRow)}</tbody>;

    return groupRows(data, groupBy).map(({ name, items }) => (
      <tbody key={name}>
        <tr className={STRIPE}>
          <th
            scope="rowgroup"
            colSpan={columns.length}
            className={`${CELL_SIZE[size]} border-b ${LINE} text-left font-semibold text-gray-900 dark:text-white`}
          >
            {name}
          </th>
        </tr>
        {items.map(renderRow)}
      </tbody>
    ));
  };

  return (
    <div className={`overflow-hidden rounded-xl border ${LINE} ${className}`}>
      {isLoading && (
        <span role="status" className="sr-only">
          Memuat {caption}
        </span>
      )}
      {/* Di luar area gulir supaya tidak ikut tergeser. Pembaca layar memakai <caption> di dalam tabel. */}
      {!isCaptionHidden && (
        <div aria-hidden="true" className={`border-b ${LINE} px-4 py-3 font-semibold text-gray-900 dark:text-white`}>
          {caption}
        </div>
      )}
      {/* Bisa di-focus supaya tabel yang lebar atau tinggi dapat digulir dengan keyboard */}
      <div
        role="region"
        aria-label={caption}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="relative overflow-auto focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-digital-blue-500"
        style={{ maxHeight }}
      >
        <table aria-busy={isLoading} className="w-full border-separate border-spacing-0">
          <caption className="sr-only">{caption}</caption>
          <thead className={maxHeight === undefined ? "" : "sticky top-0 z-[2]"}>
            <tr className={SURFACE}>
              {columns.map((column, columnIndex) => (
                <th
                  key={column.key}
                  scope="col"
                  style={{ width: column.width }}
                  className={`${getCellClass(column, columnIndex)} border-b-2 ${LINE} !text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          {renderBody()}
          {hasFooter && (
            <tfoot className={maxHeight === undefined ? "" : "sticky bottom-0 z-[2]"}>
              <tr className={STRIPE}>
                {columns.map((column, columnIndex) => (
                  <td
                    key={column.key}
                    className={`${getCellClass(column, columnIndex)} border-t ${LINE} font-semibold text-gray-900 dark:text-white`}
                  >
                    {typeof column.footer === "function" ? column.footer(data) : column.footer}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

export default UITable;
