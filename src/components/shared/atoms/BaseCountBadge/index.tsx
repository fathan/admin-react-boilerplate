export interface BaseCountBadgeProps {
  /** Jumlahnya. `0` menampilkan titik tanpa angka. */
  count: number;
  /** Di atas angka ini tampil sebagai `99+`. Default: `99`. */
  max?: number;
  /** Teks untuk pembaca layar, mis. `"3 pesan belum dibaca"`. */
  label: string;
  /** `muted` untuk hal yang tidak mendesak, mis. percakapan yang dibisukan. Default: `"primary"`. */
  tone?: "primary" | "muted";
  className?: string;
}

const TONE = {
  primary: "bg-digital-blue-600 text-white",
  muted: "bg-gray-500 text-white dark:bg-gray-600",
};

/** Atom: jumlah hal baru, mis. pesan yang belum dibaca. */
const BaseCountBadge = ({ count, max = 99, label, tone = "primary", className = "" }: BaseCountBadgeProps) => (
  <span
    className={`inline-flex shrink-0 items-center justify-center rounded-full text-[11px] font-semibold leading-none tabular-nums ${
      count > 0 ? "h-5 min-w-5 px-1.5" : "h-2.5 w-2.5"
    } ${TONE[tone]} ${className}`}
  >
    {count > 0 && <span aria-hidden="true">{count > max ? `${max}+` : count}</span>}
    <span className="sr-only">{label}</span>
  </span>
);

export default BaseCountBadge;
