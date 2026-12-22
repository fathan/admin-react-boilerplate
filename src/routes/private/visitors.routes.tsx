import { Navigate } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const visitorsRoutes = {
  path: "visitors",
  lazy: lazyPage(() => import("@/pages/cms/Visitor")),
  children: [
    { index: true,
      element: <Navigate to="list" replace />
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Visitor/List"))
    },
  ]
}