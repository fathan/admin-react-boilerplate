import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/** Link ke halaman dokumentasi lain. */
export const DocLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={`/documentations/${to}`} className="text-blue-600 underline dark:text-blue-400">
    {children}
  </Link>
);
