import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/** Tautan ke halaman dokumentasi lain. `to` ditulis tanpa `/documentations`, mis. `"button/basic"`. */
export const DocLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={`/documentations/${to}`} className="text-primary-600 underline dark:text-primary-400">
    {children}
  </Link>
);
