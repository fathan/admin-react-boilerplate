import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppState {
  pageTitle: string;
  setPageTitle: (title: string) => void;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  /** Menu geser di layar kecil. Tidak disimpan, jadi selalu tertutup saat halaman dibuka. */
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (isOpen: boolean) => void;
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
    }),
    {
      name: "app-storage", // key on localStorage
      partialize: (state) => ({ isSidebarCollapsed: state.isSidebarCollapsed }),
    }
  )
);
