import type { ComponentType } from "react";

/** File halaman gagal diunduh: koneksi putus, atau file lama sudah diganti versi baru. */
export class PageLoadError extends Error {
  override name = "PageLoadError";
}

/**
 * Isi `lazy` di route, supaya kode halaman baru diunduh saat dibuka. Halaman sebelumnya tetap
 * tampil sampai yang baru siap.
 *
 * @example
 * { path: "list", lazy: lazyPage(() => import("@/pages/cms/Posts/List")) }
 */
export const lazyPage = (load: () => Promise<{ default: ComponentType }>) => async () => {
  try {
    return { Component: (await load()).default };
  } catch (error) {
    console.error(error);
    throw new PageLoadError("Halaman gagal dimuat");
  }
};
