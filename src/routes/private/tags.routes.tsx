import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const tagsRoutes = {
  path: "tags",
  lazy: lazyPage(() => import("@/pages/cms/Tags")),
  children: [
    { index: true, loader: () => redirect("list") },
    { path: "list", lazy: lazyPage(() => import("@/pages/cms/Tags/List")) },
    { path: "create", lazy: lazyPage(() => import("@/pages/cms/Tags/Create")) },
    { path: "detail/:id", lazy: lazyPage(() => import("@/pages/cms/Tags/Detail")) },
    { path: "update/:id", lazy: lazyPage(() => import("@/pages/cms/Tags/Update")) },
  ],
};
