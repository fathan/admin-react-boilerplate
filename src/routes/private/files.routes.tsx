import { lazyPage } from "../lazyPage";

export const filesRoutes = {
  path: "files",
  lazy: lazyPage(() => import("@/pages/cms/Sample/FileManager"))
}