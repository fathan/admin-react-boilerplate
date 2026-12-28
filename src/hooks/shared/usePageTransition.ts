import { useLayoutEffect, useRef, type RefObject } from "react";
import { useLocation } from "react-router-dom";

const DURATION_MS = 250;

/**
 * Isi halaman memudar masuk setiap kali pindah halaman, sementara sidebar dan header diam. Perubahan query, mis. filter
 * tabel, tidak dianimasikan.
 *
 * Hanya opasitas yang dianimasikan: `transform` akan menggeser elemen `fixed` di dalam halaman.
 */
export const usePageTransition = (ref: RefObject<HTMLElement>) => {
  const { pathname } = useLocation();
  const previousPathname = useRef(pathname);

  // Sebelum halaman baru digambar, supaya tidak berkedip
  useLayoutEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = ref.current?.animate?.({ opacity: [0, 1] }, { duration: DURATION_MS, easing: "ease-out" });
    return () => animation?.cancel();
  }, [pathname, ref]);
};
