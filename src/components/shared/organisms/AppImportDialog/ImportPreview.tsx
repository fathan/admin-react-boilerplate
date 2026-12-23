import { useState } from "react";

import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import type { ImportColumn, ParsedRow } from "./parseImport";

/** Tabel yang sangat panjang membuat browser berat, jadi hanya sebagian yang ditampilkan. */
const MAX_PREVIEW_ROWS = 100;

interface ImportPreviewProps<T> {
  columns: ImportColumn[];
  rows: ParsedRow<T>[];
}

/** Isi file beserta kesalahannya, sebelum disimpan. */
const ImportPreview = <T,>({ columns, rows }: ImportPreviewProps<T>) => {
  const [view, setView] = useState("all");
  const invalidRows = rows.filter((row) => !row.data);
  const shownRows = view === "errors" ? invalidRows : rows;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex flex-wrap gap-x-4 text-sm font-medium">
          <span className="text-green-600 dark:text-green-400">
            {`${rows.length - invalidRows.length} ready to import`}
          </span>
          {invalidRows.length > 0 && (
            <span className="text-red-600 dark:text-red-400">{`${invalidRows.length} with errors`}</span>
          )}
        </p>

        {invalidRows.length > 0 && (
          <BaseSegmentedControl
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { label: "All rows", value: "all" },
              { label: "Only errors", value: "errors" },
            ]}
          />
        )}
      </div>

      <div className="max-h-[45vh] overflow-auto rounded-lg border border-gray-200 dark:border-white/10">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-[1] bg-gray-50 text-xs text-gray-500 dark:bg-dark-raised dark:text-gray-400">
            <tr>
              <th className="px-3 py-2 font-semibold">Row</th>
              {columns.map(({ key, header }) => (
                <th key={key} className="whitespace-nowrap px-3 py-2 font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shownRows.slice(0, MAX_PREVIEW_ROWS).map(({ rowNumber, cells, errors }) => (
              <tr key={rowNumber} className="border-t border-gray-100 align-top dark:border-white/10">
                <td className="px-3 py-2 tabular-nums text-gray-500 dark:text-gray-400">{rowNumber}</td>
                {columns.map(({ key, isSecret }) => (
                  <td key={key} className={`px-3 py-2 ${errors[key] ? "bg-red-50 dark:bg-red-500/10" : ""}`}>
                    {isSecret && cells[key] ? "••••••••" : cells[key]}
                    {errors[key] && (
                      <span className="block text-xs text-red-600 dark:text-red-400">{errors[key]}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {shownRows.length > MAX_PREVIEW_ROWS && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {`Showing the first ${MAX_PREVIEW_ROWS} of ${shownRows.length} rows. All valid rows will be imported.`}
        </p>
      )}
    </div>
  );
};

export default ImportPreview;
