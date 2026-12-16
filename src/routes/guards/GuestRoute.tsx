import { Navigate, Outlet, useLocation } from "react-router-dom";
import { navGroups } from "@/components/layouts/Sidebar/menu";
import { useUserRole } from "@/hooks/shared/useUserRole";
import { useAuthStore } from "@/stores/authStore";
import { canAccessPath } from "@/utils/access.utils";

/** Halaman khusus tamu. User yang sudah login diarahkan ke halaman tujuannya. */
const GuestRoute = () => {
  const token = useAuthStore((state) => state.token);
  const userRole = useUserRole();
  const from = useLocation().state?.from;

  if (token) {
    const canReturn = from && canAccessPath(navGroups, from.pathname, userRole);
    return <Navigate to={canReturn ? from : "/"} replace />;
  }

  return <Outlet />;
};

export default GuestRoute;
