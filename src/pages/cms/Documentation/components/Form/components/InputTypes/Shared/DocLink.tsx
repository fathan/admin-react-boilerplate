import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/** Link ke halaman dokumentasi lain. */
export const DocLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={`/documentations/${to}`} className="text-primary-600 underline dark:text-primary-400">
    {children}
  </Link>
);
