import { lazyPage } from "../lazyPage";

export const dashboardRoutes = {
  path: "dashboard",
  lazy: lazyPage(() => import("@/pages/cms/Dashboard")),
}