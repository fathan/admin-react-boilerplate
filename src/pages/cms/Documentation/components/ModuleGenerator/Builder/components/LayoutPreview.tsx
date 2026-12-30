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
  /** `id` field yang baru ditambahkan, supaya terlihat bedanya. */
  addedIds?: number[];
}

/** Gambaran susunan form di layar lebar, dengan urutan, bagian, dan lebar yang sama seperti hasilnya. */
export const LayoutPreview = ({ fields, columns, isTabbed, addedIds = [] }: LayoutPreviewProps) => {
  const tabs = groupFields(fields.length ? fields : parseCommand(`x ${DEFAULT_FIELDS.join(" ")}`).fields, isTabbed);

  return (
    <figure>
      <figcaption className="mb-2 text-sm font-medium">Susunan di layar lebar</figcaption>
      <div className="space-y-4 rounded-lg bg-gray-50 p-3 dark:bg-white/5">
        {tabs.map(({ title: tab, groups }, tabIndex) => (
          <div key={groups[0]!.fields[0]!.id} className="space-y-3">
            {tab && (
              <p className="border-b border-gray-300 pb-1 text-xs font-semibold dark:border-white/20">
                Tab {tabIndex + 1}: {tab}
              </p>
            )}
            {groups.map(({ title, isList, fields: items }) => (
              <div
                key={items[0]!.id}
                className={isList ? "rounded border border-dashed border-gray-400 p-2 dark:border-white/30" : ""}
              >
                {title && (
                  <p className="mb-2 text-xs font-semibold">
                    {title}
                    {isList && (
                      <span className="font-normal text-gray-600 dark:text-gray-400">
                        {" "}
                        (daftar, barisnya bisa ditambah dan dihapus)
                      </span>
                    )}
                  </p>
                )}
                <ul className={`grid gap-2 ${GRID[columns]}`}>
                  {items.map((field) => (
                    <li
                      key={field.id}
                      className={`truncate rounded border bg-white px-3 py-2 text-xs dark:bg-dark-surface ${
                        addedIds.includes(field.id)
                          ? "border-primary-600 dark:border-primary-400"
                          : "border-gray-300 dark:border-white/20"
                      } ${getSpan(field, columns)}`}
                    >
                      <code>{field.name || "(belum bernama)"}</code>
                      {addedIds.includes(field.id) && <span className="font-semibold"> (baru)</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        Di ponsel semua field menjadi satu kolom.{tabs.length > 1 && " Setiap tab ditampilkan bergantian."}
      </p>
    </figure>
  );
};
