import { Info } from "lucide-react";

/** Keterangan di atas halaman Design System yang menampilkan nilai langsung. */
export const LiveNote = ({ children }: { children: React.ReactNode }) => (
  <p className="flex gap-3 rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700 dark:border-white/10 dark:bg-dark-surface dark:text-gray-300">
    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
    <span>{children}</span>
  </p>
);
