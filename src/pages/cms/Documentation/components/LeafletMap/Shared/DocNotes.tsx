import type { ReactNode } from "react";

/** Daftar catatan di halaman dokumentasi. */
export const DocNotes = ({ children }: { children: ReactNode }) => (
  <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">{children}</ul>
);
