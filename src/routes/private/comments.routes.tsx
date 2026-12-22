import { Navigate } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const commentsRoutes = {
  path: "comments",
  lazy: lazyPage(() => import("@/pages/cms/Comments")),
  children: [
    { index: true,
      element: <Navigate to="list" replace />
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Comments/List"))
    },
  ]
}