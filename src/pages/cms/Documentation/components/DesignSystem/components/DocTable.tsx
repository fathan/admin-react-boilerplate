import type { ReactNode } from "react";

interface DocTableProps {
  caption: string;
  headers: string[];
  rows: { key: string; cells: ReactNode[] }[];
}

/** Tabel token. Sel pertama adalah nama barisnya. */
export const DocTable = ({ caption, headers, rows }: DocTableProps) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <caption className="pb-2 text-left font-medium">{caption}</caption>
      <thead>
        <tr className="border-b border-gray-200 text-gray-600 dark:border-white/10 dark:text-gray-400">
          {headers.map((header) => (
            <th key={header} scope="col" className="py-2 pr-4 text-left font-medium">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, cells: [first, ...cells] }) => (
          <tr key={key} className="border-b border-gray-200 dark:border-white/10">
            <th scope="row" className="whitespace-nowrap py-2 pr-4 text-left font-normal">
              {first}
            </th>
            {cells.map((cell, index) => (
              <td key={index} className="py-2 pr-4">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
