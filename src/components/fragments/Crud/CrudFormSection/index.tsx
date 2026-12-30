import type { ReactNode } from "react";

interface CrudFormSectionProps {
  title: string;
  /** Kelas untuk susunan field-nya, mis. grid. */
  className?: string;
  children: ReactNode;
}

/** Kelompok field dengan judul. `fieldset` membuat judulnya ikut dibacakan pembaca layar. */
const CrudFormSection = ({ title, className, children }: CrudFormSectionProps) => (
  <fieldset className="m-0 min-w-0 border-0 border-t border-solid border-gray-200 p-0 pt-6 first:border-t-0 first:pt-0 dark:border-white/10">
    {/* `float` membuat legend mengikuti jarak dalam fieldset, bukan menempel di garis atasnya */}
    <legend className="float-left mb-4 w-full p-0 text-lg font-semibold">{title}</legend>
    <div className={`clear-both ${className ?? ""}`}>{children}</div>
  </fieldset>
);

export default CrudFormSection;
