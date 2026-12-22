import { Navigate } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const menusRoutes = {
  path: "menus",
  lazy: lazyPage(() => import("@/pages/cms/Menus")),
  children: [
    { index: true,
      element: <Navigate to="list" replace />
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Menus/List"))
    },
  ]
}