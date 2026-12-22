import { lazyPage } from "../lazyPage";

export const settingsRoutes = {
  path: "settings",
  lazy: lazyPage(() => import("@/pages/cms/Sample/Settings"))
}