import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const commentsRoutes = {
  path: "comments",
  lazy: lazyPage(() => import("@/pages/cms/Comments")),
  children: [
    { index: true,
      loader: () => redirect("list")
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Comments/List"))
    },
  ]
}