import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";

const ProtectedRoute = () => {
  const token = useAuthStore((state) => state.token);
  const { pathname, search, hash } = useLocation();

  if (!token) {
    // `from` dipakai GuestRoute untuk kembali ke halaman ini setelah login.
    return <Navigate to="/auth/login" replace state={{ from: { pathname, search, hash } }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
