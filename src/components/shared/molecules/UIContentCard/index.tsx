import type { ReactNode } from "react";

export interface UIContentCardProps {
  children: ReactNode;
}

/** Molecule: kartu pembungkus isi halaman, misalnya tabel di halaman list. */
const UIContentCard = ({ children }: UIContentCardProps) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-dark-surface">
    {children}
  </div>
);

export default UIContentCard;
