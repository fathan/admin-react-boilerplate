import { Navigate } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const mediasRoutes = {
  path: "media",
  lazy: lazyPage(() => import("@/pages/cms/Media")),
  children: [
    { index: true,
      element: <Navigate to="list" replace />
    },
    {
      path: "list",
      lazy: lazyPage(() => import("@/pages/cms/Media/List"))
    },
  ]
}