import { Outlet, useLocation } from "react-router-dom";

import AccessDenied from "@/components/layouts/AccessDenied";
import { navGroups } from "@/components/layouts/Sidebar/menu";
import { useUserRole } from "@/hooks/shared/useUserRole";
import { canAccessPath } from "@/utils/access.utils";

/** Hanya mengatur tampilan. Backend tetap wajib memeriksa role di setiap endpoint. */
const RoleRoute = () => {
  const { pathname } = useLocation();
  const userRole = useUserRole();

  return canAccessPath(navGroups, pathname, userRole) ? <Outlet /> : <AccessDenied />;
};

export default RoleRoute;
