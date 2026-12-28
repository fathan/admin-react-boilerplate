import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const usersRoutes = {
  path: "users",
  lazy: lazyPage(() => import("@/pages/cms/Users")),
  children: [
    { index: true,
      loader: () => redirect("list")
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Users/List"))
    },
    {
      path: "create",
      lazy: lazyPage(() => import("@/pages/cms/Users/Create"))
    },
    {
      path: "detail/:id",
      lazy: lazyPage(() => import("@/pages/cms/Users/Detail"))
    },
    {
      path: "update/:id",
      lazy: lazyPage(() => import("@/pages/cms/Users/Update"))
    },
  ]
}