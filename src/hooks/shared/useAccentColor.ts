import { useSyncExternalStore } from "react";

/** Skala Blue, yang tidak mengisi `--primary-*` (styles/theme-colors.css). */
const FALLBACK = { light: "0 102 255", dark: "51 133 255" };

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class", "data-theme-color"] });
  return () => observer.disconnect();
};

const getAccentColor = () => {
  const root = document.documentElement;
  const isDark = root.classList.contains("dark");
  const channels = getComputedStyle(root).getPropertyValue(isDark ? "--primary-400" : "--primary-500").trim();
  return `rgb(${(channels || FALLBACK[isDark ? "dark" : "light"]).split(/\s+/).join(", ")})`;
};

/**
 * Warna aksen pilihan user sebagai nilai CSS, untuk yang tidak bisa memakai kelas Tailwind, mis. `AppChart` yang
 * digambar di canvas. Ikut berganti bersama warna aksen dan mode gelap.
 */
export const useAccentColor = () => useSyncExternalStore(subscribe, getAccentColor);
