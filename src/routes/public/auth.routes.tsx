import { Navigate } from "react-router-dom";

import AuthLayout from "@/components/layouts/AuthLayout";
import { lazyPage } from "../lazyPage";

/** Untuk mengganti halaman login utama, ganti `lazy` di path `login`. */
const authPages = [
  {
    index: true,
    element: <Navigate to="login" replace />
  },
  {
    path: "login",
    lazy: lazyPage(() => import("@/pages/auth/LoginSplitMockup")) // "@/pages/auth/Login"
  },
  {
    path: "login-split-carousel",
    lazy: lazyPage(() => import("@/pages/auth/LoginSplitCarousel"))
  },
  {
    path: "login-split-image",
    lazy: lazyPage(() => import("@/pages/auth/LoginSplitImage"))
  },
  {
    path: "login-split-gradient",
    lazy: lazyPage(() => import("@/pages/auth/LoginSplitGradient"))
  },
  {
    path: "login-split-mockup",
    lazy: lazyPage(() => import("@/pages/auth/LoginSplitMockup"))
  },
  {
    path: "forgot-password",
    lazy: lazyPage(() => import("@/pages/auth/ForgotPassword"))
  },
  {
    path: "register",
    lazy: lazyPage(() => import("@/pages/auth/Register"))
  },
];

export const authRoutes = {
  path: "/auth",
  element: <AuthLayout />,
  children: authPages,
}

/** Halaman yang sama untuk dilihat dari dokumentasi, karena `/auth` menolak user yang sudah login. */
export const authPreviewRoutes = {
  path: "/preview/auth",
  element: <AuthLayout />,
  children: authPages,
}
