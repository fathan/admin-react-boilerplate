import { Outlet, useLocation } from "react-router-dom";

import AccessDenied from "@/components/layouts/AccessDenied";
import { navGroups } from "@/components/layouts/Sidebar/menu";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { canAccessPath } from "@/utils/access.utils";

/** Hanya mengatur tampilan. Backend tetap wajib memeriksa izin di setiap endpoint. */
const RoleRoute = () => {
  const { pathname } = useLocation();
  const access = usePermissions();

  return canAccessPath(navGroups, pathname, access) ? <Outlet /> : <AccessDenied />;
};

export default RoleRoute;
