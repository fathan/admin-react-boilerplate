import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/** Link antarhalaman auth. `to` relatif, mis. `"../register"`, supaya juga berfungsi di preview dokumentasi. */
export const AuthLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link
    to={to}
    className="rounded font-medium text-digital-blue-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-digital-blue-500 dark:text-digital-blue-300"
  >
    {children}
  </Link>
);
