import { DEFAULT_FIELDS, getFieldWidth, groupFields, parseCommand, type BuilderField } from "../command";

/** Kelas ditulis utuh, karena Tailwind tidak mengenali nama yang dirangkai. */
const GRID = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" } as Record<number, string>;

const getSpan = (field: BuilderField, columns: number) => {
  const width = getFieldWidth(field);
  if (columns === 1 || width === "single") return "";
  return width === "full" ? "col-span-full" : "col-span-2";
};

interface LayoutPreviewProps {
  fields: BuilderField[];
  columns: number;
  isTabbed: boolean;
}

/** Gambaran susunan form di layar lebar, dengan urutan, bagian, dan lebar yang sama seperti hasilnya. */
export const LayoutPreview = ({ fields, columns, isTabbed }: LayoutPreviewProps) => {
  const groups = groupFields(fields.length ? fields : parseCommand(`x ${DEFAULT_FIELDS.join(" ")}`).fields);

  return (
    <figure>
      <figcaption className="mb-2 text-sm font-medium">Susunan di layar lebar</figcaption>
      <div className="space-y-4 rounded-lg bg-gray-50 p-3 dark:bg-white/5">
        {groups.map(({ title, fields: items }, groupIndex) => (
          <div key={items[0]!.id}>
            {title && (
              <p className="mb-2 text-xs font-semibold">
                {isTabbed ? `Tab ${groupIndex + 1}: ${title}` : title}
              </p>
            )}
            <ul className={`grid gap-2 ${GRID[columns]}`}>
              {items.map((field) => (
                <li
                  key={field.id}
                  className={`truncate rounded border border-gray-300 bg-white px-3 py-2 text-xs dark:border-white/20 dark:bg-dark-surface ${getSpan(field, columns)}`}
                >
                  <code>{field.name || "(belum bernama)"}</code>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        Di ponsel semua field menjadi satu kolom.{isTabbed && groups.length > 1 && " Setiap tab ditampilkan bergantian."}
      </p>
    </figure>
  );
};
