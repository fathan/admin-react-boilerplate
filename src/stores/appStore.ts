import { create } from "zustand";
import { persist } from "zustand/middleware";

import { DEFAULT_APPEARANCE, sanitizeAppearance, type Appearance } from "@/config/appearance";

/** Pengaturan tampilan dipasang di `<html>` oleh `useApplyAppearance`. */
interface AppState extends Appearance {
  pageTitle: string;
  setPageTitle: (title: string) => void;
  toggleSidebar: () => void;
  /** Menu geser di layar kecil. Tidak disimpan, jadi selalu tertutup saat halaman dibuka. */
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (isOpen: boolean) => void;
  /** Drawer pengaturan tampilan. Tidak disimpan. */
  isAppearanceOpen: boolean;
  setAppearanceOpen: (isOpen: boolean) => void;
  setAppearance: (changes: Partial<Appearance>) => void;
  resetAppearance: () => void;
}

/**
 * Versi 0 hanya punya warna tema: `default` bersidebar putih, warna lain sekaligus mewarnai sidebar.
 * Sekarang keduanya terpisah, jadi pilihan lama dipecah supaya tampilannya tidak berubah.
 */
const migrateFromThemeColor = (saved: Record<string, unknown>) => {
  const { themeColor } = saved;
  if (!themeColor || themeColor === "default") return { ...saved, themeColor: DEFAULT_APPEARANCE.themeColor };
  return { ...saved, sidebarStyle: "brand" };
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...DEFAULT_APPEARANCE,

      pageTitle: "Dashboard",
      setPageTitle: (title) => set({ pageTitle: title }),

      toggleSidebar: () =>
        set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

      isMobileMenuOpen: false,
      setMobileMenuOpen: (isOpen) => set({ isMobileMenuOpen: isOpen }),

      isAppearanceOpen: false,
      setAppearanceOpen: (isOpen) => set({ isAppearanceOpen: isOpen }),

      setAppearance: (changes) => set(changes),
      resetAppearance: () => set(DEFAULT_APPEARANCE),
    }),
    {
      name: "app-storage", // key on localStorage
      version: 1,
      partialize: (state) => sanitizeAppearance(state),
      migrate: (saved, version) =>
        (version === 0 ? migrateFromThemeColor((saved ?? {}) as Record<string, unknown>) : saved) as Appearance,
      merge: (saved, current) => ({ ...current, ...sanitizeAppearance((saved ?? {}) as Partial<Appearance>) }),
    }
  )
);
