import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const posRoutes = {
  path: "pos",
  lazy: lazyPage(() => import("@/pages/cms/Pos")),
  children: [
    { index: true, loader: () => redirect("cashier") },
    { path: "cashier", lazy: lazyPage(() => import("@/pages/cms/Pos/Cashier")) },
    { path: "transactions", lazy: lazyPage(() => import("@/pages/cms/Pos/Transactions")) },
  ],
};
