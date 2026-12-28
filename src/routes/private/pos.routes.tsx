import { Navigate } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const posRoutes = {
  path: "pos",
  lazy: lazyPage(() => import("@/pages/cms/Pos")),
  children: [
    { index: true, element: <Navigate to="cashier" replace /> },
    { path: "cashier", lazy: lazyPage(() => import("@/pages/cms/Pos/Cashier")) },
    { path: "transactions", lazy: lazyPage(() => import("@/pages/cms/Pos/Transactions")) },
  ],
};
