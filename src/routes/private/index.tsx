import { Navigate } from "react-router-dom";

import CmsLayout from "@/components/layouts/CmsLayout";
import ErrorPage from "@/components/layouts/ErrorPage";
import ProtectedRoute from "../guards/ProtectedRoute";
import RoleRoute from "../guards/RoleRoute";
import { authPreviewRoutes } from "../public/auth.routes";

import { dashboardRoutes } from "./dashboard.routes";
import { profileRoutes } from "./profile.routes";
import { documentationRoutes } from "./documentation.routes";
import { usersRoutes } from "./users.routes";
import { postsRoutes } from "./posts.routes";
import { pagesRoutes } from "./pages.routes";
import { rolesRoutes } from "./roles.routes";
import { commentsRoutes } from "./comments.routes";
import { categoriesRoutes } from "./categories.routes";
import { tagsRoutes } from "./tags.routes";
import { mediasRoutes } from "./media.routes";
import { menusRoutes } from "./menus.routes";
import { visitorsRoutes } from "./visitors.routes";
import { posRoutes } from "./pos.routes";
// make:module menambahkan import di atas baris ini

export const privateRoutes = {
  element: <ProtectedRoute />,
  children: [
    authPreviewRoutes,
    {
      path: "/",
      element: <CmsLayout />,
      children: [
        {
          index: true,
          element: <Navigate to="dashboard" replace />
        },
        {
          element: <RoleRoute />,
          // Di dalam CmsLayout, jadi menu tetap bisa dipakai saat sebuah halaman gagal.
          errorElement: <ErrorPage />,
          children: [
            dashboardRoutes,
            profileRoutes,
            documentationRoutes,
            usersRoutes,
            postsRoutes,
            pagesRoutes,
            tagsRoutes,
            rolesRoutes,
            categoriesRoutes,
            commentsRoutes,
            mediasRoutes,
            menusRoutes,
            visitorsRoutes,
            posRoutes,
            // make:module menambahkan route di atas baris ini
          ]
        }
      ]
    }
  ]
}