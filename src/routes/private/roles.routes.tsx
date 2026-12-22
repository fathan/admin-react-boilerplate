import { Navigate } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const rolesRoutes = {
  path: "roles",
  lazy: lazyPage(() => import("@/pages/cms/Roles")),
  children: [
    { index: true,
      element: <Navigate to="list" replace />
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Roles/List"))
    },
  ]
}