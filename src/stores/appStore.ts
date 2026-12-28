import { create } from "zustand";
import { persist } from "zustand/middleware";

import { DEFAULT_THEME_COLOR, isThemeColor, type ThemeColor } from "@/config/themeColors";

interface AppState {
  pageTitle: string;
  setPageTitle: (title: string) => void;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  /** Menu geser di layar kecil. Tidak disimpan, jadi selalu tertutup saat halaman dibuka. */
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (isOpen: boolean) => void;
  /** Warna utama aplikasi, dipasang di `<html>` oleh `useApplyThemeColor`. */
  themeColor: ThemeColor;
  setThemeColor: (color: ThemeColor) => void;
  resetThemeColor: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      pageTitle: "Dashboard",
      setPageTitle: (title) => set({ pageTitle: title }),

      isSidebarCollapsed: false,
      toggleSidebar: () =>
        set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

      isMobileMenuOpen: false,
      setMobileMenuOpen: (isOpen) => set({ isMobileMenuOpen: isOpen }),

      themeColor: DEFAULT_THEME_COLOR,
      setThemeColor: (themeColor) => set({ themeColor }),
      resetThemeColor: () => set({ themeColor: DEFAULT_THEME_COLOR }),
    }),
    {
      name: "app-storage", // key on localStorage
      partialize: (state) => ({
        isSidebarCollapsed: state.isSidebarCollapsed,
        themeColor: state.themeColor,
      }),
      // Warna tersimpan bisa tidak dikenal lagi, mis. setelah satu pilihan dihapus dari daftar.
      merge: (persisted, current) => {
        const saved = { ...current, ...(persisted as Partial<AppState> | undefined) };
        return { ...saved, themeColor: isThemeColor(saved.themeColor) ? saved.themeColor : DEFAULT_THEME_COLOR };
      },
    }
  )
);
