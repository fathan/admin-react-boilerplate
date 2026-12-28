import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const pagesRoutes = {
  path: "pages",
  lazy: lazyPage(() => import("@/pages/cms/Pages")),
  children: [
    { index: true,
      loader: () => redirect("list")
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Pages/List"))
    },
    {
      path: "create",
      lazy: lazyPage(() => import("@/pages/cms/Pages/Create"))
    },
    {
      path: "detail/:id",
      lazy: lazyPage(() => import("@/pages/cms/Pages/Detail"))
    },
    {
      path: "update/:id",
      lazy: lazyPage(() => import("@/pages/cms/Pages/Update"))
    },
  ]
}