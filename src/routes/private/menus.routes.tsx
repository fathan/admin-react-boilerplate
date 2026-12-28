import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const menusRoutes = {
  path: "menus",
  lazy: lazyPage(() => import("@/pages/cms/Menus")),
  children: [
    { index: true,
      loader: () => redirect("list")
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Menus/List"))
    },
  ]
}