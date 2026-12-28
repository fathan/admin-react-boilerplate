import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const visitorsRoutes = {
  path: "visitors",
  lazy: lazyPage(() => import("@/pages/cms/Visitor")),
  children: [
    { index: true,
      loader: () => redirect("list")
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Visitor/List"))
    },
  ]
}