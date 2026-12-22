import { useMemo } from "react";

import BaseBadge, { type BaseBadgeProps } from "@/components/shared/atoms/BaseBadge";

import {
  diffRecords,
  diffWords,
  formatDiffValue,
  isEmptyValue,
  type DiffRecord,
  type FieldChangeType,
  type FieldDiff,
  type TextPart,
} from "./utils";

export interface UIDiffViewerProps {
  /** Data lama. `null` jika data baru dibuat. */
  before: DiffRecord | null | undefined;
  /** Data baru. `null` jika data dihapus. */
  after: DiffRecord | null | undefined;
  /** Nama field yang ditampilkan, mis. `{ "address.city": "Kota" }`. Default: nama key. */
  labels?: Record<string, string>;
  /** Ubah tampilan nilai per field, mis. format Rupiah. Tidak dipanggil untuk nilai kosong. */
  formatters?: Record<string, (value: unknown) => string>;
  /** Field yang tidak ditampilkan, mis. `["updated_at"]`. */
  ignoreKeys?: string[];
  /** Tampilkan juga field yang tidak berubah. Default: `false`. */
  showUnchanged?: boolean;
  /** Nama tabel untuk pembaca layar. */
  caption?: string;
  emptyText?: string;
  className?: string;
}

const TYPE_META: Record<FieldChangeType, { label: string; palette: BaseBadgeProps["colorPalette"] }> = {
  added: { label: "Ditambah", palette: "green" },
  removed: { label: "Dihapus", palette: "red" },
  changed: { label: "Diubah", palette: "blue" },
  unchanged: { label: "Tetap", palette: "gray" },
};

const REMOVED_CLASS = "rounded-sm bg-red-100 text-red-900 dark:bg-red-500/25 dark:text-red-100";
const ADDED_CLASS = "rounded-sm bg-green-100 text-green-900 no-underline dark:bg-green-500/25 dark:text-green-100";

const DiffText = ({ parts, side }: { parts: TextPart[]; side: "removed" | "added" }) => {
  const shown = parts.filter(({ type }) => type === "same" || type === side);
  if (shown.length === 0) return <span className="text-gray-500 dark:text-gray-400">(kosong)</span>;

  return (
    <>
      {shown.map(({ text, type }, index) => {
        if (type === "removed") return <del key={index} className={REMOVED_CLASS}>{text}</del>;
        if (type === "added") return <ins key={index} className={ADDED_CLASS}>{text}</ins>;
        return <span key={index}>{text}</span>;
      })}
    </>
  );
};

/**
 * Molecule: perbandingan data sebelum dan sesudah diubah, field demi field.
 * Kata yang berubah ditandai. Cocok untuk detail log aktivitas.
 */
const UIDiffViewer = ({
  before,
  after,
  labels,
  formatters,
  ignoreKeys,
  showUnchanged = false,
  caption = "Perubahan data",
  emptyText = "Tidak ada perubahan",
  className = "",
}: UIDiffViewerProps) => {
  const rows = useMemo(() => {
    const format = (key: string, value: unknown) =>
      isEmptyValue(value) ? "" : (formatters?.[key]?.(value) ?? formatDiffValue(value));

    return diffRecords(before, after)
      .filter(({ key, type }) => !ignoreKeys?.includes(key) && (showUnchanged || type !== "unchanged"))
      .map((field: FieldDiff) => ({
        ...field,
        parts: diffWords(format(field.key, field.before), format(field.key, field.after)),
      }));
  }, [before, after, formatters, ignoreKeys, showUnchanged]);

  if (rows.length === 0) {
    return <p className={`text-sm text-gray-500 dark:text-gray-400 ${className}`}>{emptyText}</p>;
  }

  return (
    <div
      className={`overflow-x-auto rounded-lg border border-solid border-gray-200 dark:border-white/10 ${className}`}
    >
      <table className="w-full min-w-[560px] table-fixed text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-gray-50 text-gray-600 dark:bg-white/5 dark:text-gray-400">
            <th scope="col" className="w-1/4 px-4 py-2.5 font-medium">Field</th>
            <th scope="col" className="px-4 py-2.5 font-medium">Sebelum</th>
            <th scope="col" className="px-4 py-2.5 font-medium">Sesudah</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, type, parts }) => (
            <tr key={key} className="border-0 border-t border-solid border-gray-200 align-top dark:border-white/10">
              <th scope="row" className="break-words px-4 py-3 font-medium">
                <span className="mb-1 block">{labels?.[key] ?? key}</span>
                <BaseBadge size="xs" colorPalette={TYPE_META[type].palette}>
                  {TYPE_META[type].label}
                </BaseBadge>
              </th>
              <td className="whitespace-pre-wrap break-words px-4 py-3">
                <DiffText parts={parts} side="removed" />
              </td>
              <td className="whitespace-pre-wrap break-words px-4 py-3">
                <DiffText parts={parts} side="added" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UIDiffViewer;
