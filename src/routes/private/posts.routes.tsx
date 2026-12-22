import { Navigate } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const postsRoutes = {
  path: "posts",
  lazy: lazyPage(() => import("@/pages/cms/Posts")),
  children: [
    { index: true,
      element: <Navigate to="list" replace />
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Posts/List"))
    },
    {
      path: "create",
      lazy: lazyPage(() => import("@/pages/cms/Posts/Create"))
    },
    {
      path: "detail/:id",
      lazy: lazyPage(() => import("@/pages/cms/Posts/Detail"))
    },
    {
      path: "update/:id",
      lazy: lazyPage(() => import("@/pages/cms/Posts/Update"))
    },
  ]
}