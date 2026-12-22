import { Outlet } from "react-router-dom";

import { usePageTitle } from "@/hooks/shared/usePageTitle";

/** Daftar halamannya ada di sidebar: `src/components/layouts/Sidebar/documentation.menu.ts`. */
export default function Documentation() {
  usePageTitle("Documentation");

  return <Outlet />;
}
