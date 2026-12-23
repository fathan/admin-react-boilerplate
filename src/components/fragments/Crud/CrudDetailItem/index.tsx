import type { ReactNode } from "react";

interface CrudDetailItemProps {
  label: string;
  /** Kosong ditampilkan sebagai "-". */
  children: ReactNode;
  /** Selebar halaman, mis. untuk teks panjang. */
  isWide?: boolean;
}

/** Satu baris data di halaman detail. Letakkan di dalam `<dl>`. */
const CrudDetailItem = ({ label, children, isWide = false }: CrudDetailItemProps) => (
  <div className={isWide ? "sm:col-span-full" : ""}>
    <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
    <dd className="mt-1 whitespace-pre-line break-words font-medium">{children ?? "-"}</dd>
  </div>
);

export default CrudDetailItem;
