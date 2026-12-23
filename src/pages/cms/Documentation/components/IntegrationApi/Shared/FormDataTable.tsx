import type { FormDataEntry } from "./demoData";

type FormDataTableProps = {
  entries: FormDataEntry[];
  caption?: string;
};

/** Tabel isi FormData: satu baris per `formData.append(key, value)`. */
export const FormDataTable = ({ entries, caption }: FormDataTableProps) => (
  <div className="overflow-x-auto rounded-lg border dark:border-white/10">
    <table className="w-full text-left text-sm">
      {caption && (
        <caption className="px-3 pt-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {caption}
        </caption>
      )}
      <thead>
        <tr className="border-b text-gray-500 dark:text-gray-400 dark:border-white/10">
          <th className="px-3 py-2 font-medium">Key</th>
          <th className="px-3 py-2 font-medium">Value</th>
        </tr>
      </thead>
      <tbody>
        {entries.length === 0 ? (
          <tr>
            <td className="px-3 py-2 text-gray-500 dark:text-gray-400" colSpan={2}>
              FormData kosong.
            </td>
          </tr>
        ) : (
          entries.map(({ key, value, isFile }, index) => (
            <tr key={`${key}-${index}`} className="border-b align-top last:border-b-0 dark:border-white/10">
              <td className="px-3 py-1.5">
                <code>{key}</code>
              </td>
              <td className="break-all px-3 py-1.5">
                {isFile ? (
                  <span className="text-purple-700 dark:text-purple-300">File: {value}</span>
                ) : (
                  // Tanda kutip menegaskan bahwa nilainya string, termasuk angka dan boolean.
                  <code>{JSON.stringify(value)}</code>
                )}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);
