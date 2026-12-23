export interface MapLegendItem {
  label: string;
  color: string;
}

export interface UIMapLegendProps {
  items: MapLegendItem[];
  /** Arti warnanya, mis. `"Jumlah penduduk"`. */
  title?: string;
  /** Label yang sedang disorot. Kosong berarti semuanya tampil biasa. */
  activeLabels?: string[];
  /** Jika diisi, setiap keterangan menjadi tombol. */
  onToggle?: (label: string) => void;
  className?: string;
}

const CONTENT = "flex items-center gap-1.5 tabular-nums";

/** Molecule: keterangan warna pada peta. Bisa diklik untuk menyorot jika `onToggle` diisi. */
const UIMapLegend = ({ items, title, activeLabels = [], onToggle, className = "" }: UIMapLegendProps) => (
  <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-600 dark:text-gray-400 ${className}`}>
    {title && <span className="font-semibold text-gray-800 dark:text-gray-200">{title}</span>}
    <ul
      aria-label={title ?? "Keterangan warna"}
      className={`m-0 flex list-none flex-wrap p-0 ${onToggle ? "-ml-2 gap-1" : "gap-x-4 gap-y-2"}`}
    >
      {items.map(({ label, color }) => {
        const isActive = activeLabels.includes(label);
        const swatch = <span aria-hidden="true" className="h-3 w-3 rounded-sm" style={{ backgroundColor: color }} />;

        return (
          <li key={label} className={onToggle ? "" : CONTENT}>
            {onToggle ? (
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onToggle(label)}
                className={`${CONTENT} min-h-7 cursor-pointer rounded-md border px-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-digital-blue-500 ${
                  isActive
                    ? "border-digital-blue-500 bg-digital-blue-50 text-digital-blue-700 dark:bg-digital-blue-500/20 dark:text-digital-blue-200"
                    : "border-transparent hover:bg-gray-100 dark:hover:bg-white/5"
                } ${activeLabels.length > 0 && !isActive ? "opacity-60" : ""}`}
              >
                {swatch}
                {label}
              </button>
            ) : (
              <>
                {swatch}
                {label}
              </>
            )}
          </li>
        );
      })}
    </ul>
  </div>
);

export default UIMapLegend;
