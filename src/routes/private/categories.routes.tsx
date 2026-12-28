import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const categoriesRoutes = {
  path: "categories",
  lazy: lazyPage(() => import("@/pages/cms/Categories")),
  children: [
    { index: true,
      loader: () => redirect("list")
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Categories/List"))
    },
    {
      path: "create",
      lazy: lazyPage(() => import("@/pages/cms/Categories/Create"))
    },
    {
      path: "detail/:id",
      lazy: lazyPage(() => import("@/pages/cms/Categories/Detail"))
    },
    {
      path: "update/:id",
      lazy: lazyPage(() => import("@/pages/cms/Categories/Update"))
    },
  ]
}