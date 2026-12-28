import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const mediasRoutes = {
  path: "media",
  lazy: lazyPage(() => import("@/pages/cms/Media")),
  children: [
    { index: true,
      loader: () => redirect("list")
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Media/List"))
    },
  ]
}