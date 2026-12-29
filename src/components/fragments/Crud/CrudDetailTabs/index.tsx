import { NavLink, useLocation, useResolvedPath } from "react-router-dom";

import type { Permission } from "@/config/permissions";
import { usePermissions } from "@/hooks/shared/usePermissions";

export interface CrudDetailTab {
  label: string;
  /** Alamat di belakang halaman detail, mis. `"tasks"`. `""` untuk halaman detailnya sendiri. */
  path: string;
  /** Tab disembunyikan jika user tidak punya izin ini. */
  permission?: Permission;
}

interface CrudDetailTabsProps {
  /** Nama datanya. Tidak tampil di tab pertama, karena halaman detailnya sudah punya judul. */
  title: string;
  tabs: CrudDetailTab[];
}

/** Tab di halaman detail. Setiap tab punya alamat sendiri, jadi letakkan di layout route `detail/:id`. */
const CrudDetailTabs = ({ title, tabs }: CrudDetailTabsProps) => {
  const { can } = usePermissions();
  const { pathname } = useLocation();
  const isOverview = useResolvedPath(".").pathname === pathname.replace(/\/$/, "");

  return (
    <>
      {!isOverview && <p className="mb-2 break-words text-xl font-semibold">{title}</p>}
      <nav aria-label={title} className="mb-6 overflow-x-auto overflow-y-hidden border-b border-gray-200 dark:border-white/10">
        <ul className="flex gap-1">
          {tabs
            .filter(({ permission }) => !permission || can(permission))
            .map(({ label, path }) => (
              <li key={path}>
                <NavLink
                  to={path || "."}
                  end={!path}
                  className={({ isActive }) =>
                    `block whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 ${
                      isActive
                        ? "border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400"
                        : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
        </ul>
      </nav>
    </>
  );
};

export default CrudDetailTabs;
