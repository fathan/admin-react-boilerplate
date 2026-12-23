export type DocPropsRow = {
  name: string;
  type: string;
  /** Default: `"-"` */
  defaultValue?: string;
  note: string;
};

type DocPropsTableProps = {
  caption: string;
  rows: DocPropsRow[];
};

/** Tabel parameter di halaman dokumentasi */
export const DocPropsTable = ({ caption, rows }: DocPropsTableProps) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <caption className="pb-2 text-left font-medium">{caption}</caption>
      <thead>
        <tr className="border-b text-gray-500 dark:text-gray-400">
          <th className="py-2 pr-4 font-medium">Nama</th>
          <th className="py-2 pr-4 font-medium">Tipe</th>
          <th className="py-2 pr-4 font-medium">Default</th>
          <th className="py-2 font-medium">Keterangan</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ name, type, defaultValue = "-", note }) => (
          <tr key={name} className="border-b align-top">
            <td className="py-2 pr-4">
              <code>{name}</code>
            </td>
            <td className="py-2 pr-4">
              <code className="text-xs">{type}</code>
            </td>
            <td className="py-2 pr-4">{defaultValue}</td>
            <td className="min-w-48 py-2 text-gray-600 dark:text-gray-400">{note}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
