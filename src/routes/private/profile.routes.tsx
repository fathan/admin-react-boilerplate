import { lazyPage } from "../lazyPage";

/** Tidak ada di menu sidebar, jadi terbuka untuk semua role. Dibuka dari menu akun di header. */
export const profileRoutes = {
  path: "profile",
  lazy: lazyPage(() => import("@/pages/cms/Profile")),
};
