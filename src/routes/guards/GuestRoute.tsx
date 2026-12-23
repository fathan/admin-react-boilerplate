import { Navigate, Outlet, useLocation } from "react-router-dom";
import { navGroups } from "@/components/layouts/Sidebar/menu";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useAuthStore } from "@/stores/authStore";
import { canAccessPath } from "@/utils/access.utils";

/** Halaman khusus tamu. User yang sudah login diarahkan ke halaman tujuannya. */
const GuestRoute = () => {
  const token = useAuthStore((state) => state.token);
  const access = usePermissions();
  const from = useLocation().state?.from;

  if (token) {
    const canReturn = from && canAccessPath(navGroups, from.pathname, access);
    return <Navigate to={canReturn ? from : "/"} replace />;
  }

  return <Outlet />;
};

export default GuestRoute;
