import { useLayoutEffect } from "react";

import { useAppStore } from "@/stores/appStore";

/** Pasang warna tema pilihan user di `<html>`, sebelum halaman pertama kali digambar. */
export function useApplyThemeColor() {
  const themeColor = useAppStore((state) => state.themeColor);

  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme-color", themeColor);
  }, [themeColor]);
}
