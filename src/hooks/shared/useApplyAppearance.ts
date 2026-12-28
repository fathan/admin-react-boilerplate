import { useLayoutEffect } from "react";

import { useAppStore } from "@/stores/appStore";

/** Pasang pengaturan tampilan pilihan user di `<html>`, sebelum halaman pertama kali digambar. */
export function useApplyAppearance() {
  const themeColor = useAppStore((state) => state.themeColor);
  const sidebarStyle = useAppStore((state) => state.sidebarStyle);
  const direction = useAppStore((state) => state.direction);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme-color", themeColor);
    root.setAttribute("data-sidebar", sidebarStyle);
    root.dir = direction;
  }, [themeColor, sidebarStyle, direction]);
}
