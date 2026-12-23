import { Navigate } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const rolesRoutes = {
  path: "roles",
  lazy: lazyPage(() => import("@/pages/cms/Roles")),
  children: [
    { index: true, element: <Navigate to="list" replace /> },
    { path: "list", lazy: lazyPage(() => import("@/pages/cms/Roles/List")) },
    { path: "create", lazy: lazyPage(() => import("@/pages/cms/Roles/Create")) },
    { path: "update/:id", lazy: lazyPage(() => import("@/pages/cms/Roles/Update")) },
  ],
};
